import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Course } from './schemas/course.schema';
import { Model } from 'mongoose';

@Injectable()
export class CourseService {
  constructor(@InjectModel(Course.name) private courseModel: Model<Course>) {}

  async create(createCourseDto: CreateCourseDto) {
    try {
      if (
        !createCourseDto.name ||
        !createCourseDto.description ||
        !createCourseDto.level ||
        createCourseDto.price === undefined
      ) {
        throw new BadRequestException('All course fields are required');
      }

      if (createCourseDto.price < 0) {
        throw new BadRequestException('Price cannot be negative');
      }

      const course = await this.courseModel.create({
        name: createCourseDto.name,
        description: createCourseDto.description,
        level: createCourseDto.level,
        price: createCourseDto.price,
      });
      return course;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create course');
    }
  }

  async findAll() {
    try {
      const courses = await this.courseModel.find();
      return courses;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve courses',
        error,
      );
    }
  }

  async findOne(id: string) {
    try {
      if (!id) {
        throw new BadRequestException('Course ID is required');
      }

      const course = await this.courseModel.findOne({ _id: id });

      if (!course) {
        throw new NotFoundException('Course not found');
      }

      return course;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to retrieve course');
    }
  }

  async update(id: string, updateCourseDto: UpdateCourseDto) {
    try {
      if (!id) {
        throw new BadRequestException('Course ID is required');
      }

      if (updateCourseDto.price !== undefined && updateCourseDto.price < 0) {
        throw new BadRequestException('Price cannot be negative');
      }

      const course = await this.courseModel.findByIdAndUpdate(
        id,
        updateCourseDto,
        {
          new: true,
      });

      if (!course) {
        throw new NotFoundException('Course not found');
      }

      return course;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update course');
    }
  }

  async remove(id: string) {
    try {
      if (!id) {
        throw new BadRequestException('Course ID is required');
      }

      const course = await this.courseModel.findByIdAndDelete({ _id: id });

      if (!course) {
        throw new NotFoundException('Course not found');
      }

      return course;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete course');
    }
  }
}
