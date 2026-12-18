import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateStudentDto } from './dto/create.student.dto';
import argon from "argon2"


type UserType = { id: number, branch_id: number, center_id: number }

@Injectable()
export class StudentsService {
    constructor(private prisma: PrismaService) { }

    private async checkBranch(user: UserType, branchId: number) {
        if (user.center_id) {
            const existBranch = await this.prisma.branches.findFirst({
                where: {
                    center_id: user.center_id,
                    id: branchId
                }
            })

            if (!existBranch) {
                throw new ForbiddenException("You can't add student to this branch")
            }
        } else {
            if (branchId != user.branch_id) {
                throw new ForbiddenException("You can't add student to this branch")
            }
        }
    }


    async getStudents(user: UserType) {
        await this.checkBranch(user, user.branch_id)

        let students = await this.prisma.students.findMany({
            select: {
                id: true,
                fullname: true,
                phone: true,
                email: true,
                photo: true,
                gender: true,
                birthdate: true,
                created_at: true,
            },
            orderBy: {
                created_at: "desc"
            }
        })

        return {
            success: true,
            data: students
        }
    }
    async createStudent(payload: CreateStudentDto, user: UserType, photo?: string) {
        await this.checkBranch(user, payload.branch_id)

        const hashPass = await argon.hash(payload.password)

        const newStudent = await this.prisma.students.create({
            data: {
                fullname: payload.fullname,
                phone: payload.phone,
                email: payload.email,
                photo: photo ? `/uploads/student/${photo}` : null,
                birthdate: new Date(payload.birthdate),
                gender: payload.gender,
                password: hashPass,
                branch_id: payload.branch_id,
                groupStudents: {
                    create: payload.groupIds?.map((groupId) => ({
                        group_id: groupId,
                        branch_id:payload.branch_id
                    }))
                },
                created_by: user.id,
            }
        });

        return {
            success: true,
            message: "Student created successfully"
        }
    }
}
