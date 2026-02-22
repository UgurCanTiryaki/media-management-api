import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserDocument } from 'src/users/schemas/users.schema';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): UserDocument => {
    const request = ctx
      .switchToHttp()
      .getRequest<Request & { user: UserDocument }>();

    return request.user;
  },
);
