import { Request } from 'express';

import { UserDocument } from 'src/users/schemas/users.schema';
import { MediaDocument } from '../schemas/media.schema';

export interface MediaRequest extends Request {
  user: UserDocument;
  media: MediaDocument;
}
