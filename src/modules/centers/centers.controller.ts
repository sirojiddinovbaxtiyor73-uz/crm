import { Body, Controller, Post } from '@nestjs/common';
import { CentersService } from './centers.service';
import { CreateCenterDto } from './dto/create.dto';

@Controller('centers')
export class CentersController {
    constructor(private readonly centerService:CentersService){}
    @Post()
    async createCenter(@Body() payload:CreateCenterDto){
        return this.centerService.createCenter(payload)
    }
}
