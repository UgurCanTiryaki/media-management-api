import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import { MediaDocument } from 'src/media/schemas/media.schema';

export const CurrentMedia = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): MediaDocument => {
    const request = ctx
      .switchToHttp()
      .getRequest<Request & { media: MediaDocument }>();

    return request.media;
  },
);
