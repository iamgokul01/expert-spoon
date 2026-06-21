import Header from '../Header' // Adjust the import path based on your folder structure
import './index.css'

const NotFound = () => (
  <div className="not-found-page-container">
    <Header />
    <div className="not-found-content-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/jobby-app-not-found-img.png"
        alt="not found"
        className="not-found-image"
      />
      <h1 className="not-found-heading">Page Not Found</h1>
      <p className="not-found-description">
        we're sorry, the page you requested could not be found
      </p>
    </div>
  </div>
)

export default NotFound
