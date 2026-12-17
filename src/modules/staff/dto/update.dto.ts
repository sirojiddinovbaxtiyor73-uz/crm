import { OmitType, PartialType } from "@nestjs/swagger";
import { CreateStaffDto } from "./create.dto";

export class UpdateStaffDto extends PartialType(OmitType(CreateStaffDto, ["branch_id"] as const)) { }