import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UnsupportedMediaTypeException, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { StaffService } from './staff.service';
import { CreateStaffDto } from './dto/create.dto';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/roles';
import { Roles } from '../../generated/prisma/enums';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import type { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

type ReqType = Request & { user: { branch_id: number, center_id: number } }

@ApiBearerAuth()
@Controller('staff')
export class StaffController {
    constructor(private readonly staffService: StaffService) { }

    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(":branchId")
    async getStaff(
        @Param("branchId", ParseIntPipe) branchId: number,
        @Req() req: ReqType
    ) {
        return this.staffService.getStaff(branchId, req.user)
    }

    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`
    })
    @ApiBody({
        schema: {
            type: "object",
            properties: {
                fullname: { type: "string" },
                role: { type: "string", enum: Object.values(Roles) },
                phone: { type: "string", example: "+998901234567" },
                email: { type: "string" },
                birthdate: { type: "string", format: "date", example: "2000-10-10" },
                password: { type: "string" },
                branch_id: { type: "number" },
                photo: { type: "string", format: "binary" }
            }
        }
    })
    @ApiConsumes("multipart/form-data")
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Post()
    @UseInterceptors(
        FileInterceptor("photo", {
            storage: diskStorage({
                destination: "./uploads/staff",
                filename: (req, file, cb) => {
                    cb(null, `${Date.now()}${extname(file.originalname)}`)
                },
            }),
            limits: { fileSize: 2 * 1024 * 1024 },
            fileFilter: (req, file, cb) => {
                if (!/^image\/(jpeg|png|svg|jpeg |webp)$/.test(file.mimetype)) {
                    return cb(new UnsupportedMediaTypeException("Faqat jpeg, png,svg,jpeg  yoki webp rasm yuklash mumkin"), false)
                }
                cb(null, true)
            },
        })
    )
    async createStaff(
        @Body() payload: CreateStaffDto,
        @UploadedFile() file: Express.Multer.File,
        @Req() req: ReqType
    ) {
        return this.staffService.createStaff(payload, req.user, file?.filename)
    }
}