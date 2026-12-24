import { Home, Circle , FileText, Users, Calendar, Briefcase, BookOpen, Book, MessageSquare, Mail, Clock } from "react-feather";

export default [
  {
    id: 'dashboard',
    title: 'داشبورد',
    icon: <Home size={20} />,
    navLink: '/dashboard'
  },
  {
    id: "courses",
    title: "مدیریت دوره ها",
    icon: <BookOpen size={20} />,
    children: [
      {
        id: 'CourseList',
        title: 'لیست دوره ها',
        icon: <Circle size={12} />,
        navLink: '/courses/list'
      },
      {
        id: 'AddCourses',
        title: 'ساخت دوره جدید',
        icon: <Circle size={12} />,
        navLink: '/courses/Add'
      },
      {
        id: "CourseLevels",
        title: "مدیریت سطح دوره ها",
        icon: <Circle size={12} />,
        navLink: "/course-levels/list",
      },
      {
        id: "Technologies",
        title: "مدیریت تکنولوژی دوره ها",
        icon: <Circle size={12} />,
        navLink: "/technologies/list",
      },
      {
        id: "Statuses",
        title: "مدیریت وضعیت دوره ها",
        icon: <Circle size={12} />,
        navLink: "/statuses/list",
      },
    ],
  },
  {
  id: 'sessions',
  title: 'جلسه ها',
  icon: <Calendar size={20} />,
  children: [
    {
      id: 'sessionHomeWork',
      title: 'لیست تکالیف',
      icon: <Circle size={12} />,
      navLink: '/sessions/homework'
    }
  ]
  },
  {
    id: 'comments',
    title: 'دیدگاه ها',
    icon: <MessageSquare size={20} />,
    navLink: '/comments'
  },
  {
    id: 'users',
    title: 'کاربران',
    icon: <Users size={20} />,
    navLink: '/users/list'
  },
  {
    id: 'news',
    title: 'اخبار و مقالات',
    icon: <FileText size={20} />,
    navLink: '/news',
    children: [
      {
        id: 'newsList',
        title: 'لیست اخبار',
        icon: <Circle size={12} />,
        navLink: '/news/newsList'
      },
      {
        id: 'addNews',
        title: 'اضافه کردن مقاله',
        icon: <Circle size={12} />,
        navLink: '/news/newsAdd'
      },
      {
        id: 'newsCategory',
        title: 'دسته بندی مقاله',
        icon: <Circle size={12} />,
        navLink: "/news/newsCategory",
      },
    ],
  },
  {
    id: "schedule",
    title: "مدیریت بازه زمانی",
    icon: <Calendar size={20} />,
    navLink: "/schedule",
    children: [
      {
        id: "scheduleAdmin",
        title: "بازه زمانی ادمین",
        icon: <Circle size={12} />,
        navLink: "/schedule/admin",
      },
      {
        id: "scheduleTeacher",
        title: "بازه زمانی استاد",
        icon: <Circle size={12} />,
        navLink: "/schedule/teacher",
      },
      {
        id: "scheduleStudent",
        title: "بازه زمانی دانشجو",
        icon: <Circle size={12} />,
        navLink: "/schedule/student",
      },
    ],
  },
  {
    id: "events",
    title: "رویدادها",
    icon: <Clock size={20} />,
    navLink: "/events",
  },
  {
    id: "buildings",
    title: "ساختمان ها",
    icon: <Briefcase size={20} />,
    navLink: "/buildings",
  },
  {
    id: "department",
    title: "بخش ها",
    icon: <Book size={20} />,
    navLink: "/department",
  },
  {
    id: "tickets",
    title: "مدیریت تیکت ها",
    icon: <Mail size={20} />,
    navLink: "/tickets",
    children: [
      {
        id: "allTickets",
        title: "همه تیکت ها",
        icon: <Circle size={12} />,
        navLink: "/tickets/list/all",
      },
      {
        id: "notAcceptedTickets",
        title: "تیکت های در انتظار",
        icon: <Circle size={12} />,
        navLink: "/tickets/list/notAccepted",
      },
      {
        id: "myTickets",
        title: "تیکت های من",
        icon: <Circle size={12} />,
        navLink: "/tickets/list/mine",
      },
    ],
  },
  {
    id: 'adminChat',
    title: 'چت',
    icon: <MessageSquare size={20} />,
    navLink: '/chat'
  },
];
