// ** React Imports
import { Fragment, lazy } from 'react'
import { Navigate } from 'react-router-dom'
// ** Layouts
import BlankLayout from '@layouts/BlankLayout'
import VerticalLayout from '@src/layouts/VerticalLayout'
import HorizontalLayout from '@src/layouts/HorizontalLayout'
import LayoutWrapper from '@src/@core/layouts/components/layout-wrapper'
import { ProtectedRoute, GuestRoute } from '../ProtectedRoute'

// ** Route Components
import PublicRoute from '@components/routes/PublicRoute'

// ** Utils
import { isObjEmpty } from '@utils'
import CourseAdd from '../../pages/CourseAdd'
import CoursesList from '../../pages/CoursesList'
import CourseDetail from '../../pages/CourseDetail'
import CourseEdit from '../../pages/CourseEdit'
import UsersList from '../../pages/UsersList'
import TermsList from '../../pages/TermsList'
import UserDetail from '../../pages/UserDetail'
import CommentsList from '../../pages/CommentsList'
import ClassRoomsList from '../../pages/ClassRoomsList'
import ClassRoomDetail from '../../pages/ClassRoomDetail'
import SessionHomeWork from '../../pages/SessionHomeWork'
import AdminChat from '../../pages/AdminChat'

const getLayout = {
  blank: <BlankLayout />,
  vertical: <VerticalLayout />,
  horizontal: <HorizontalLayout />
}

// ** Document title
const TemplateTitle = '%s - Vuexy React Admin Template'

// ** Default Route
const DefaultRoute = '/dashboard'
const Technologies = lazy(() => import('../../pages/Technologies'))
const Statuses = lazy(() => import('../../pages/Statuses'))
const CourseLevels = lazy(() => import('../../pages/CourseLevels'))
const Dashboard = lazy(() => import("../../pages/Dashboard"));
const Login = lazy(() => import("../../pages/Login"));
const Register = lazy(() => import("../../pages/Register"));
const ForgotPassword = lazy(() => import("../../pages/ForgotPassword"));
const Error = lazy(() => import("../../pages/Error"));
const NewsList = lazy(() => import("../../pages/NewsList"));
const NewsDetail = lazy(() => import("../../pages/NewsDetail"));
const AddNews = lazy(() => import("../../pages/NewsAdd"));
const NewsCategory = lazy(() => import("../../pages/NewsCategory"));
const Schedule = lazy(() => import("../../pages/Schedule"));
const Events = lazy(() => import("../../pages/Events"));
const Buildings = lazy(() => import("../../pages/Buildings"));
const Department = lazy(() => import("../../pages/Department"));
const Tickets = lazy(() => import("../../pages/Tickets"));
const TicketsDetails = lazy(() => import("../../pages/TicketsDetails"));

// ** Merge Routes
const Routes = [
  {
    path: '/',
    index: true,
    element: <Navigate replace to={DefaultRoute} />
  },
  {
    path: '/dashboard',
    element: <Dashboard />
  },

  // courses
  {
    path: '/courses/Add',
    element: <CourseAdd />
  },
  {
    path: '/courses/list',
    element: <CoursesList />
  },
  {
    path: '/courses/Detail/:id',
    element: <CourseDetail />
  },
  {
    path: '/courses/Edit/:id',
    element: <CourseEdit />
  },

  // comments
  {
    path: '/comments',
    element: <CommentsList />
  },

  // technologies, statuses, course levels
  {
    path: '/technologies/list',
    element: <Technologies />
  },
  {
    path: '/statuses/list',
    element: <Statuses />
  },
  {
    path: '/course-levels/list',
    element: <CourseLevels />
  },

  // user
  {
    path: '/users/list',
    element: <UsersList />
  },
  {
    path: '/users/detail/:id',
    element: <UserDetail />
  },

  // news
  {
    path: '/news/newsList',
    element: <NewsList />
  },

  // Schedule
  {
    path: "/schedule/:pageType",
    element: <Schedule />
  },

  // Events
  {
    path: "/events",
    element: <Events />
  },

  // Department
  {
    path: "/buildings",
    element: <Buildings />
  },
  {
    path: "/department",
    element: <Department />
  },

  // Tickets
  {
    path: "/tickets/list/:pageType",
    element: <Tickets />
  },
  {
    path: "/tickets/details/:ticketId",
    element: <TicketsDetails />
  },

  // auth
  {
    path: '/news/newsList/:id',
    element: <NewsDetail />
  },
  {
    path: '/news/newsAdd',
    element: <AddNews />
  },
  {
    path: '/news/newsCategory',
    element: <NewsCategory />
  },

  // terms
  {
    path: '/terms',
    element: <TermsList />
  },

  // classrooms
  {
    path: '/classrooms',
    element: <ClassRoomsList />
  },
  {
    path: '/classrooms/detail/:id',
    element: <ClassRoomDetail />
  },

  // sessions
  {
    path: '/sessions/homework',
    element: <SessionHomeWork />
  },
  // chat
  {
    path: '/chat',
    element: <AdminChat />
  },

  // auth
  {
    path: '/login',
    element: <Login />,
    meta: { layout: 'blank', guest: true }
  },
  {
    path: '/register',
    element: <Register />,
    meta: { layout: 'blank', guest: true }
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
    meta: { layout: 'blank', guest: true }
  },

  // error
  {
    path: '/error',
    element: <Error />,
    meta: { layout: 'blank', public: true }
  },
  {
    path: '*',
    element: <Error />,
    meta: { layout: 'blank', public: true }
  }
]

const getRouteMeta = route => {
  if (isObjEmpty(route.element.props)) {
    if (route.meta) {
      return { routeMeta: route.meta }
    } else {
      return {}
    }
  }
}

const MergeLayoutRoutes = (layout, defaultLayout) => {
  const LayoutRoutes = []

  if (Routes) {
    Routes.filter(route => {
      let isBlank = false
      // ** Checks if Route layout or Default layout matches current layout
      if (
        (route.meta && route.meta.layout && route.meta.layout === layout) ||
        ((route.meta === undefined || route.meta.layout === undefined) && defaultLayout === layout)
      ) {
        let RouteTag = ProtectedRoute
        if (route.meta?.guest) RouteTag = GuestRoute
        if (route.meta?.public) RouteTag = PublicRoute

        // ** Check for public or private route
        if (route.meta) {
          route.meta.layout === 'blank' ? (isBlank = true) : (isBlank = false)
        }
        if (route.element) {
          const Wrapper =
            // eslint-disable-next-line multiline-ternary
            isObjEmpty(route.element.props) && isBlank === false
              ? // eslint-disable-next-line multiline-ternary
                LayoutWrapper
              : Fragment

          route.element = (
            <Wrapper {...(isBlank === false ? getRouteMeta(route) : {})}>
              <RouteTag route={route}>{route.element}</RouteTag>
            </Wrapper>
          )
        }

        // Push route to LayoutRoutes
        LayoutRoutes.push(route)
      }
      return LayoutRoutes
    })
  }
  return LayoutRoutes
}

const getRoutes = layout => {
  const defaultLayout = layout || 'vertical'
  const layouts = ['vertical', 'horizontal', 'blank']

  const AllRoutes = []

  layouts.forEach(layoutItem => {
    const LayoutRoutes = MergeLayoutRoutes(layoutItem, defaultLayout)

    AllRoutes.push({
      path: '/',
      element: getLayout[layoutItem] || getLayout[defaultLayout],
      children: LayoutRoutes
    })
  })
  return AllRoutes
}

export { DefaultRoute, TemplateTitle, Routes, getRoutes }