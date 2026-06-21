import {BrowserRouter, Switch, Route, Redirect} from 'react-router-dom'
import Cookies from 'js-cookie'
import Login from './component/Login'
import Home from './component/Home'
import Jobs from './component/Jobs'
import JobItemDetails from './component/JobItemDetails'
import NotFound from './component/NotFound' // <-- 1. Import the component

import './App.css'

const App = () => (
  <BrowserRouter>
    <Switch>
      <Route path="/login" exact component={Login} />

      <Route
        path="/"
        exact
        render={() =>
          Cookies.get('jwt_token') ? <Home /> : <Redirect to="/login" />
        }
      />

      <Route
        path="/jobs"
        exact
        render={() =>
          Cookies.get('jwt_token') ? <Jobs /> : <Redirect to="/login" />
        }
      />

      <Route
        path="/jobs/:id"
        exact
        render={props =>
          Cookies.get('jwt_token') ? (
            <JobItemDetails {...props} />
          ) : (
            <Redirect to="/login" />
          )
        }
      />

      {/* 2. Add the catch-all route at the very end of the Switch */}
      <Route component={NotFound} />
    </Switch>
  </BrowserRouter>
)

export default App
