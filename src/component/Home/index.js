import {withRouter, Link} from 'react-router-dom'
import Header from '../Header' // Adjust the import path based on your folder structure
import './index.css'

const Home = () => (
  <>
    <Header />
    <div className="home-container">
      <div className="home-content">
        <h1 className="home-heading">Find The Job That Fits Your Life</h1>
        <p className="home-description">
          Millions of people are searching for jobs, salary information, company
          reviews. Find the job that fits your abilities and potential.
        </p>
        {/* Test Case: HTML button element wrapped with Link */}
        <Link to="/jobs" className="find-jobs-link">
          <button type="button" className="find-jobs-button">
            Find Jobs
          </button>
        </Link>
      </div>
    </div>
  </>
)

// Wrap Home with withRouter to inject the history prop
export default withRouter(Home)
