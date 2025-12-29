import Foundation
import AVFoundation
import UIKit
import React

@objc(VideoCreator)
class VideoCreator: NSObject {
  var isCancelled = false
  @objc(cancelVideo:rejecter:)
  func cancelVideo(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    self.isCancelled = true
    print("Video generation cancelled by user via Native Module")
    resolve(true)
  }

  @objc(createVideo:settings:resolver:rejecter:)
  func createVideo(_ images: [String], settings: [String: Any], resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
  
    self.isCancelled = false
    
    let filename = "output_\(Int(Date().timeIntervalSince1970)).mp4"
    let fileURL = FileManager.default.temporaryDirectory.appendingPathComponent(filename)
    
    try? FileManager.default.removeItem(at: fileURL)
    
    let slideDuration = settings["duration"] as? Double ?? 3.0
    let transitionDuration = 1.0
    let fps: Int32 = 30
    
    let resolution = settings["resolution"] as? String ?? "720p"
    let width: CGFloat = (resolution == "1080p") ? 1920 : 1280
    let height: CGFloat = (resolution == "1080p") ? 1080 : 720
    let videoSize = CGSize(width: width, height: height)
    
    guard let writer = try? AVAssetWriter(outputURL: fileURL, fileType: .mp4) else {
      reject("ERROR", "Could not create AVAssetWriter", nil)
      return
    }
    
    let videoSettings: [String: Any] = [
      AVVideoCodecKey: AVVideoCodecType.h264,
      AVVideoWidthKey: width,
      AVVideoHeightKey: height
    ]
    
    let writerInput = AVAssetWriterInput(mediaType: .video, outputSettings: videoSettings)
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: writerInput, sourcePixelBufferAttributes: [
      kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32ARGB),
      kCVPixelBufferWidthKey as String: width,
      kCVPixelBufferHeightKey as String: height
    ])
    
    if writer.canAdd(writerInput) {
        writer.add(writerInput)
    } else {
        reject("ERROR", "Cannot add input to writer", nil)
        return
    }
    
    guard writer.startWriting() else {
      reject("ERROR", "Could not start writing", nil)
      return
    }
    
    writer.startSession(atSourceTime: .zero)
    
    let queue = DispatchQueue(label: "video-generation")
    writerInput.requestMediaDataWhenReady(on: queue) {
      
      let totalImages = images.count
      let framesPerSlide = Int(Double(fps) * slideDuration)
      let framesTransition = Int(Double(fps) * transitionDuration)
      
      var frameCounter: Int64 = 0
      var currentImageIndex = 0
      
      var currentImage: UIImage? = self.loadImage(from: images[0])
      
      while writerInput.isReadyForMoreMediaData {
        
        if self.isCancelled {
            writerInput.markAsFinished()
            writer.cancelWriting()
            try? FileManager.default.removeItem(at: fileURL)
            return
        }

        if currentImageIndex >= totalImages {
          writerInput.markAsFinished()
          writer.finishWriting {
            if !self.isCancelled {
                resolve(fileURL.absoluteString)
            }
          }
          break
        }
        
        let frameTime = CMTimeMake(value: frameCounter, timescale: fps)
        
        let frameInSlide = Int(frameCounter) % framesPerSlide
        let isTransitioning = frameInSlide > (framesPerSlide - framesTransition)
        
        let nextIndex = currentImageIndex + 1
        
        var buffer: CVPixelBuffer?
        
        if isTransitioning && nextIndex < totalImages {
            if let nextImage = self.loadImage(from: images[nextIndex]), let curr = currentImage {
                let transitionProgress = CGFloat(frameInSlide - (framesPerSlide - framesTransition)) / CGFloat(framesTransition)
                buffer = self.pixelBufferTransition(from: curr, to: nextImage, progress: transitionProgress, size: videoSize)
            }
        } else {
            if let curr = currentImage {
                buffer = self.pixelBuffer(from: curr, size: videoSize)
            }
        }
        
        if let buffer = buffer {
            if !adaptor.append(buffer, withPresentationTime: frameTime) {
                print("Failed to append buffer at frame \(frameCounter)")
            }
        }
        
        frameCounter += 1
        
        if (Int(frameCounter) % framesPerSlide) == 0 {
            currentImageIndex += 1
            if currentImageIndex < totalImages {
                currentImage = self.loadImage(from: images[currentImageIndex])
            }
        }
      }
    }
  }
  
  func loadImage(from path: String) -> UIImage? {
      let cleanUri = path.replacingOccurrences(of: "file://", with: "")
      if let image = UIImage(contentsOfFile: cleanUri) {
          return self.fixOrientation(of: image)
      }
      return nil
  }
  
  func fixOrientation(of image: UIImage) -> UIImage {
      if image.imageOrientation == .up { return image }
      UIGraphicsBeginImageContextWithOptions(image.size, false, image.scale)
      image.draw(in: CGRect(origin: .zero, size: image.size))
      let normalizedImage = UIGraphicsGetImageFromCurrentImageContext()
      UIGraphicsEndImageContext()
      return normalizedImage ?? image
  }

  func pixelBuffer(from image: UIImage, size: CGSize) -> CVPixelBuffer? {
      return self.pixelBufferTransition(from: image, to: nil, progress: 0, size: size)
  }
  
  func pixelBufferTransition(from image1: UIImage, to image2: UIImage?, progress: CGFloat, size: CGSize) -> CVPixelBuffer? {
      let attrs = [kCVPixelBufferCGBitmapContextCompatibilityKey: kCFBooleanTrue, kCVPixelBufferCGImageCompatibilityKey: kCFBooleanTrue] as CFDictionary
      var pixelBuffer : CVPixelBuffer?
      let status = CVPixelBufferCreate(kCFAllocatorDefault, Int(size.width), Int(size.height), kCVPixelFormatType_32ARGB, attrs, &pixelBuffer)
      
      guard status == kCVReturnSuccess, let buffer = pixelBuffer else { return nil }
      
      CVPixelBufferLockBaseAddress(buffer, [])
      let data = CVPixelBufferGetBaseAddress(buffer)
      
      let rgbColorSpace = CGColorSpaceCreateDeviceRGB()
      guard let context = CGContext(data: data, width: Int(size.width), height: Int(size.height), bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(buffer), space: rgbColorSpace, bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue) else {
          return nil
      }
      
      UIGraphicsPushContext(context)
      context.translateBy(x: 0, y: size.height)
      context.scaleBy(x: 1.0, y: -1.0)
      
      UIColor.black.setFill()
      UIRectFill(CGRect(origin: .zero, size: size))
      
      let rect1 = AVMakeRect(aspectRatio: image1.size, insideRect: CGRect(origin: .zero, size: size))
      image1.draw(in: rect1, blendMode: .normal, alpha: 1.0)
      
      if let img2 = image2 {
          let rect2 = AVMakeRect(aspectRatio: img2.size, insideRect: CGRect(origin: .zero, size: size))
          img2.draw(in: rect2, blendMode: .normal, alpha: progress)
      }
      
      UIGraphicsPopContext()
      
      CVPixelBufferUnlockBaseAddress(buffer, [])
      
      return buffer
    }
}
