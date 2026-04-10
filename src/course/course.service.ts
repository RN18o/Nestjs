import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Course } from './schemas/course.schema';
import { Model } from 'mongoose';

@Injectable()
export class CourseService {
  constructor(
    @InjectModel(Course.name)
    private readonly courseModel: Model<Course>,
  ) { }

  // Create Course
  async create(dto: CreateCourseDto) {
    return this.courseModel.create(dto);
  }

  // Get All Courses (with optional pagination)
  async findAll(page = 1, limit = 10) {
    return this.courseModel
      .find()
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
  }

  // Get Single Course
  async findOne(id: string) {
    const course = await this.courseModel.findById(id).lean();

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }

  // Update Course
  async update(id: string, dto: UpdateCourseDto) {
    const course = await this.courseModel.findByIdAndUpdate(id, dto, {
      new: true,
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }

  // Delete Course
  async remove(id: string) {
    const course = await this.courseModel.findByIdAndDelete(id);

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }
}