import { BadRequestException, Body, Controller, Get, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { StudentsService } from './students.service';
import { extname } from 'path';
import { diskStorage } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { RolesGuard } from '../../common/decorators/roles';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { Gender, Roles } from '../../generated/prisma/enums';
import { CreateStudentDto } from './dto/create.student.dto';
import type { Request } from 'express';


type ReqType = Request & { user: { id: number, branch_id: number, center_id: number } }

@ApiBearerAuth()
@Controller('students')
export class StudentsController {
    constructor(private readonly studentService: StudentsService) { }


    @ApiOperation({
        summary: ` ${Roles.creator},${Roles.admin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get()
    async getStudents(@Req() req: ReqType) {
        return this.studentService.getStudents(req.user)
    }




    @ApiOperation({
        summary: ` ${Roles.creator},${Roles.admin}`
    })
    @ApiBody({
        schema: {
            type: "object",
            properties: {
                fullname: { type: "string" },
                phone: { type: "string" },
                email: { type: "string" },
                birthdate: { type: "string", format: "date", example: "2000-10-10" },
                gender: { type: "string", enum: Object.values(Gender) },
                groupIds: { type: "array" },
                password: { type: "string" },
                branch_id: { type: "number", example: 1 },
                photo: { type: "string", format: "binary" }
            }
        }
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @ApiConsumes("multipart/form-data")
    @Post()
    @UseInterceptors(
        FileInterceptor("photo", {
            storage: diskStorage({
                destination: "./uploads/student",
                filename: (req, file, cb) => {
                    cb(null, `${Date.now()}${extname(file.originalname)}`)
                },
            }),
            limits: { fileSize: 2 * 1024 * 1024 },
            fileFilter: (req, file, cb) => {
                if (!/^image\/(jpeg|png|svg|jpeg|webp)$/.test(file.mimetype)) {
                    return cb(new BadRequestException("Faqat jpeg, png yoki webp rasm yuklash mumkin"), false)
                }
                cb(null, true)
            },
        })
    )
    async createStudent(
        @Body() payload: CreateStudentDto,
        @Req() req: ReqType,
        @UploadedFile() file?: Express.Multer.File
    ) {
        return this.studentService.createStudent(payload, req.user, file?.filename)
    }
}
