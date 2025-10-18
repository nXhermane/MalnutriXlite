import { Either, ExceptionBase, Result } from "@shared";
import { UserDto } from "../../../dtos";

export type FindByFirebaseIdResponse = Either<
  ExceptionBase | unknown,
  Result<UserDto | null>
>;
