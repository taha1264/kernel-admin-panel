const isValidImage = url => typeof url === 'string' && /^(https?:\/\/|\/)/.test(url)

const pickImage = (...urls) => urls.find(isValidImage) || null

const getCourseStatus = course => {
  if (course.isExpire) return 'منقضی'
  if (course.isActive === false || course.active === false) return 'غیرفعال'
  return course.courseStatusName || course.statusName || 'فعال'
}

const pickCourse = data => data?.courseDetailsDto ?? data?.course ?? data?.data ?? data

export const mapCourseDetail = response => {
  const course = pickCourse(response?.data)

  if (!course || typeof course !== 'object') {
    throw new Error('اطلاعات دوره از سرور دریافت نشد')
  }

  return {
    id: course.courseId || course.id,
    title: course.title,
    shortDescription: course.miniDescribe,
    description: course.describe,
    image: pickImage(course.imageAddress, course.tumbImageAddress),
    teacher: course.teacherName || course.fullName,
    teacherId: course.teacherId ?? null,
    price: course.cost,
    capacity: course.capacity,
    startTime: course.startTime,
    endTime: course.endTime,
    status: getCourseStatus(course),
    statusId: course.statusId ?? null,
    levelId: course.courseLvlId ?? null,
    googleTitle: course.googleTitle ?? '',
    imageAddress: course.imageAddress ?? '',
    tumbImageAddress: course.tumbImageAddress ?? '',
    isActive: course.isActive !== undefined ? course.isActive : course.active !== false,
    commentCount: course.commentCount ?? course.commentsCount ?? 0,
    reserveCount: course.reserveCount ?? course.courseReserveCount ?? course.reserveUserTotal ?? 0,
    studentCount: course.studentCount ?? course.courseUserCount ?? 0,
    groupCount: course.courseGroupCount ?? course.groupCount ?? course.courseGroupTotal ?? 0,
    rate: course.currentRate ?? course.rate ?? course.courseRate ?? 0
  }
}

const toOptions = (list, valueKey, labelKey) =>
  (list || []).map(item => ({ value: item[valueKey], label: item[labelKey] }))

export const emptyCourseOptions = {
  types: [],
  statuses: [],
  levels: [],
  teachers: [],
  terms: [],
  classRooms: [],
  technologies: []
}

export const mapCreateCourseOptions = response => {
  const data = response?.data ?? {}

  return {
    types: toOptions(data.courseTypeDtos, 'id', 'typeName'),
    statuses: toOptions(data.statusDtos, 'id', 'statusName'),
    levels: toOptions(data.courseLevelDtos, 'id', 'levelName'),
    teachers: toOptions(data.teachers, 'teacherId', 'fullName'),
    terms: toOptions(
      (data.termDtos || []).filter(term => !term.expire && term.termName && term.termName.trim()),
      'id',
      'termName'
    ),
    classRooms: toOptions(data.classRoomDtos, 'id', 'classRoomName'),
    technologies: toOptions(data.technologyDtos, 'id', 'techName')
  }
}
