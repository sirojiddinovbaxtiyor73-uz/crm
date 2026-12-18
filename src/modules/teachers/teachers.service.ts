import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateTeacherDto } from './dto/create.teacher.dto';
import argon from "argon2"

type UserType = { id: number, branch_id: number, center_id: number }

@Injectable()
export class TeachersService {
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
                throw new ForbiddenException("You can't add staff to this branch")
            }
        } else {
            if (branchId != user.branch_id) {
                throw new ForbiddenException("You can't add staff to this branch")
            }
        }
    }

    async getAllTeachers(user: UserType) {
        await this.checkBranch(user, user.branch_id)
        
        let teachers = await this.prisma.teachers.findMany({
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
            data: teachers
        }
    }

    async createTeacher(payload: CreateTeacherDto, user: UserType, photo?: string) {
        await this.checkBranch(user, payload.branch_id)

        const hashPass = await argon.hash(payload.password)

        await this.prisma.teachers.create({
            data: {
                fullname: payload.fullname,
                phone: payload.phone,
                password: hashPass,
                email: payload.email,
                birthdate: new Date(payload.birthdate),
                gender: payload.gender,
                photo: photo ? `/uploads/teachers/${photo}` : null,
                teachersGroups: {
                    create: payload.groupIds?.map((groupId) => ({
                        group_id: groupId,
                        branch_id:payload.branch_id
                    }))
                },
                branch_id: payload.branch_id,
                created_by: user.id
            }
        })

        return {
            success: true,
            message: "Teacher created successfully"
        }
    }
}
