import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateGroupDto } from './dto/create.group.dto';

type UserType = { id: number, branch_id: number, center_id: number }

@Injectable()
export class GroupsService {
    constructor(private prisma: PrismaService) { }

    async getAllGroups(user: UserType) {
        let allGroups = await this.prisma.groups.findMany({
            where: {
                branch_id: user.branch_id,
                status: "active"
            }
        })

        return {
            success: true,
            data: allGroups
        }
    }

    async createGroup(payload: CreateGroupDto, user: UserType) {

        const existCourse = await this.prisma.courses.findFirst({
            where: {
                id: payload.course_id,
                branch_id: user.branch_id,
                status: "active"
            }
        })

        if (!existCourse) {
            throw new NotFoundException("Course not found with this id")
        }

        const existGroup = await this.prisma.groups.findFirst({
            where: {
                name: payload.name,
                branch_id: user.branch_id
            }
        })

        if (existGroup) {
            throw new ConflictException("Group name already exist with this branch")
        }

        let current_date = new Date().getTime()
        let start_date = new Date(payload.start_date).getTime()
        if (current_date < start_date) {
            throw new BadRequestException("Invalid start_date")
        }

        let existRoom = await this.prisma.rooms.findFirst({
            where: {
                id: payload.room_id,
                branch_id: user.branch_id
            }
        })

        if (!existRoom) {
            throw new NotFoundException("Room not found with this branch")
        }

        let roomGroups = await this.prisma.groups.findMany({
            where: {
                room_id: payload.room_id,
                branch_id:user.branch_id,
                week_days: {
                    hasSome: payload.week_days
                }
            }
        })

        function getMinutes(time: string) {
            const [hours, minutes] = time.split(":").map(Number)
            return hours * 60 + minutes
        }

        let start = getMinutes(payload.start_time)
        let end = start + (existCourse.duration_hours)

        const conflict = await Promise.all(
            roomGroups.map(async (group) => {
                const course = await this.prisma.courses.findFirst({
                    where: {
                        id: group.course_id
                    },select: {
                        duration_hours: true
                    }
                })
                if (!course){
                    throw new NotFoundException("Course not found with this group")
                }

                const existingStart = getMinutes(group.start_time)
                const existingEnd = existingStart + (course.duration_hours )

                return start < existingEnd && end > existingStart
            })
        )

        const isRoomBusy = conflict.some(Boolean)

        if (isRoomBusy) {
            throw new ConflictException("Room is already  booked at this time")
        }
        



        await this.prisma.groups.create({
            data: {
                name: payload.name,
                branch_id: user.branch_id,
                created_by: user.id,
                course_id: payload.course_id,
                room_id: payload.room_id,
                start_time: payload.start_time,
                start_date: new Date(payload.start_date),
                week_days: payload.week_days,
                teachersGroups: {
                    create: payload.teacherIds?.map((teacherId) => ({
                        teacher_id: teacherId
                    }))
                },
                groupStudents: {
                    create: payload.studentIds?.map((studentId) => ({
                        student_id: studentId
                    }))
                }

            }
        })

        return {
            success: true,
            message: "group created"
        }
    }
}
