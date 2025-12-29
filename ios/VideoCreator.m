#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(VideoCreator, NSObject)

RCT_EXTERN_METHOD(createVideo:(NSArray *)images
                  settings:(NSDictionary *)settings
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
