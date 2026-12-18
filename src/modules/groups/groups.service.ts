import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateGroupDto } from './dto/create.group.dto';
import { UpdateGroupDto } from './dto/update.group.dto';

type UserType = { id: number, branch_id: number, center_id: number }

@Injectable()
export class GroupsService {
    constructor(private prisma: PrismaService) { }

    private getMinutes(time: string) {
        const [hours, minutes] = time.split(":").map(Number)
        return hours * 60 + minutes
    }

    async getGroupById(id: number, user: UserType) {

        if (!user?.branch_id) {
            throw new BadRequestException("This account is not attached to any branch")
        }
        const group = await this.prisma.groups.findFirst({
            where: {
                id,
                branch_id: user.branch_id,
                status: "active"
            },
            include: {
                course: {
                    select: {
                        id: true,
                        name: true,
                        duration_hours: true,
                        duration_month: true,
                        price: true
                    }
                },
                room: {
                    select: { id: true, name: true, capacity: true }
                },
                teachersGroups: {
                    where: { status: "active" },
                    select: {
                        teacher: {
                            select: {
                                id: true,
                                fullname: true,
                                phone: true,
                                photo: true
                            }
                        }
                    }
                },
                groupStudents: {
                    where: { status: "active" },
                    select: {
                        student: {
                            select: {
                                id: true,
                                fullname: true,
                                phone: true,
                                photo: true,
                                status: true
                            }
                        }
                    }
                }
            }
        })

        if (!group) throw new NotFoundException("Group not found")

        const { teachersGroups, groupStudents, ...rest } = group


        return {
            success: true,
            data: {
                ...rest,
                teachers: teachersGroups.map((t) => t.teacher),
                students: groupStudents.map((s) => s.student),
                students_count: groupStudents.length
            }
        }
    }

    async getAllGroups(user: UserType) {

        if (!user?.branch_id) {
            throw new BadRequestException("This account is not attached to any branch")
        }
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

        if (!user?.branch_id) {
            throw new BadRequestException("This account is not attached to any branch")
        }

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
        if (current_date > start_date) {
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

        const start = this.getMinutes(payload.start_time)
        const end = start + existCourse.duration_hours * 60

        const roomGroups = await this.prisma.groups.findMany({
            where: {
                room_id: payload.room_id,
                branch_id: user.branch_id,
                status: "active",
                week_days: { hasSome: payload.week_days }
            },
            include: { course: { select: { duration_hours: true } } }
        })

        const isRoomBusy = roomGroups.some((g) => {
            const s = this.getMinutes(g.start_time)
            const e = s + g.course.duration_hours * 60
            return start < e && end > s
        })

        if (isRoomBusy) {
            throw new ConflictException("Room is already booked at this time")
        }

        let existBranchTeacherIds = await this.prisma.teachers.findMany({
            where: {
                branch_id: user.branch_id
            }, select: {
                id: true
            }
        })
        payload.teacherIds?.map((teacherId) => {
            if (!existBranchTeacherIds.find((teacher) => teacher.id == teacherId)) {
                throw new NotFoundException(`Teacher with id ${teacherId} not found in this branch`)
            }
        })

        let existBranchStudentIds = await this.prisma.students.findMany({
            where: {
                branch_id: user.branch_id
            }, select: {
                id: true
            }
        })
        payload.studentIds?.map((studentId) => {
            if (!existBranchStudentIds.find((student) => student.id == studentId)) {
                throw new NotFoundException(`Student with id ${studentId} not found in this branch`)
            }
        })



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
                        teacher_id: teacherId,
                        branch_id: user.branch_id
                    }))
                },
                groupStudents: {
                    create: payload.studentIds?.map((studentId) => ({
                        student_id: studentId,
                        branch_id: user.branch_id
                    }))
                }

            }
        })

        return {
            success: true,
            message: "group created"
        }
    }

    async updateGroup(id: number, payload: UpdateGroupDto, user: UserType) {

        if (!user?.branch_id) {
            throw new BadRequestException("This account is not attached to any branch")
        }
        const group = await this.prisma.groups.findFirst({
            where: { id, branch_id: user.branch_id, status: "active" }
        })
        if (!group) throw new NotFoundException("Group not found")

        if (payload.name && payload.name !== group.name) {
            const exist = await this.prisma.groups.findFirst({
                where: { name: payload.name, branch_id: user.branch_id, id: { not: id } }
            })
            if (exist) throw new ConflictException("Group name already exist with this branch")
        }

        const courseId = payload.course_id ?? group.course_id
        const roomId = payload.room_id ?? group.room_id
        const weekDays = payload.week_days ?? group.week_days
        const startTime = payload.start_time ?? group.start_time

        const course = await this.prisma.courses.findFirst({
            where: { id: courseId, branch_id: user.branch_id, status: "active" }
        })
        if (!course) throw new NotFoundException("Course not found with this id")

        const room = await this.prisma.rooms.findFirst({
            where: { id: roomId, branch_id: user.branch_id }
        })
        if (!room) throw new NotFoundException("Room not found with this branch")

        const start = this.getMinutes(startTime)
        const end = start + course.duration_hours * 60

        const roomGroups = await this.prisma.groups.findMany({
            where: {
                id: { not: id },
                room_id: roomId,
                branch_id: user.branch_id,
                status: "active",
                week_days: { hasSome: weekDays }
            },
            include: { course: { select: { duration_hours: true } } }
        })

        const isRoomBusy = roomGroups.some((g) => {
            const s = this.getMinutes(g.start_time)
            const e = s + g.course.duration_hours * 60
            return start < e && end > s
        })
        if (isRoomBusy) throw new ConflictException("Room is already booked at this time")

        await this.prisma.$transaction(async (tx) => {
            await tx.groups.update({
                where: { id },
                data: {
                    name: payload.name,
                    course_id: payload.course_id,
                    room_id: payload.room_id,
                    week_days: payload.week_days,
                    start_time: payload.start_time,
                    start_date: payload.start_date ? new Date(payload.start_date) : undefined
                }
            })

            if (payload.teacherIds) {
                await tx.teachersGroup.deleteMany({ where: { group_id: id } })
                await tx.teachersGroup.createMany({
                    data: payload.teacherIds.map((teacher_id) => ({ teacher_id, group_id: id, branch_id: user.branch_id }))
                })
            }

            if (payload.studentIds) {
                await tx.groupStudents.deleteMany({ where: { group_id: id } })
                await tx.groupStudents.createMany({
                    data: payload.studentIds.map((student_id) => ({ student_id, group_id: id, branch_id: user.branch_id }))
                })
            }
        })

        return { success: true, message: "group updated" }
    }

    async deleteGroup(id: number, user: UserType) {
        if (!user?.branch_id) {
            throw new BadRequestException("This account is not attached to any branch")
        }
        
        const group = await this.prisma.groups.findFirst({
            where: { id, branch_id: user.branch_id, status: "active" }
        })
        if (!group) throw new NotFoundException("Group not found")

        await this.prisma.groups.update({
            where: { id },
            data: { status: "inactive" }
        })

        return { success: true, message: "group archived" }
    }
}
