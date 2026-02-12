import { Module } from '@nestjs/common';
import { EventosService } from './eventos.service';
import { EventosController } from './eventos.controller';
import { MateriaisModule } from '../materiais/materiais.module';

@Module({
  imports: [MateriaisModule],
  controllers: [EventosController],
  providers: [EventosService],
})
export class EventosModule {}
