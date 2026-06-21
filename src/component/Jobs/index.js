import './index.css'
import {BsSearch} from 'react-icons/bs'
import {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import Header from '../Header' // Adjust path if needed

// --- CONSTANTS ---
const employmentTypesList = [
  {label: 'Full Time', employmentTypeId: 'FULLTIME'},
  {label: 'Part Time', employmentTypeId: 'PARTTIME'},
  {label: 'Freelance', employmentTypeId: 'FREELANCE'},
  {label: 'Internship', employmentTypeId: 'INTERNSHIP'},
]

const salaryRangesList = [
  {label: '10LPA and above', salaryRangeId: '1000000'},
  {label: '20LPA and above', salaryRangeId: '2000000'},
  {label: '30LPA and above', salaryRangeId: '3000000'},
  {label: '40LPA and above', salaryRangeId: '4000000'},
]

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

// --- PROFILE COMPONENT ---
const ProfileSection = () => {
  const [profileData, setProfileData] = useState({})
  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial)

  const getProfileData = async () => {
    setApiStatus(apiStatusConstants.inProgress)
    const jwtToken = Cookies.get('jwt_token')
    const apiUrl = 'https://apis.ccbp.in/profile'
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }

    try {
      const response = await fetch(apiUrl, options)
      if (response.ok) {
        const data = await response.json()
        setProfileData({
          name: data.profile_details.name,
          profileImageUrl: data.profile_details.profile_image_url,
          shortBio: data.profile_details.short_bio,
        })
        setApiStatus(apiStatusConstants.success)
      } else {
        setApiStatus(apiStatusConstants.failure)
      }
    } catch (error) {
      setApiStatus(apiStatusConstants.failure)
    }
  }

  useEffect(() => {
    getProfileData()
  }, [])

  const renderProfileView = () => (
    <div className="profile-container">
      <img
        src={profileData.profileImageUrl}
        alt="profile"
        className="profile-image"
      />
      <h1 className="profile-name">{profileData.name}</h1>
      <p className="profile-bio">{profileData.shortBio}</p>
    </div>
  )

  const renderFailureView = () => (
    <div className="profile-error-container">
      <button type="button" className="retry-button" onClick={getProfileData}>
        Retry
      </button>
    </div>
  )

  const renderLoadingView = () => (
    <div className="profile-loader-container" data-testid="loader">
      <p className="loading-text">Loading...</p>
    </div>
  )

  switch (apiStatus) {
    case apiStatusConstants.success:
      return renderProfileView()
    case apiStatusConstants.failure:
      return renderFailureView()
    case apiStatusConstants.inProgress:
      return renderLoadingView()
    default:
      return null
  }
}

// --- FILTERS COMPONENT ---
const FiltersGroup = props => {
  const {changeEmploymentType, changeSalaryRange} = props

  return (
    <div className="filters-group-container">
      <h1 className="filter-heading">Type of Employment</h1>
      <ul className="filters-list">
        {employmentTypesList.map(type => (
          <li className="filter-item" key={type.employmentTypeId}>
            <input
              type="checkbox"
              id={type.employmentTypeId}
              className="checkbox-input"
              value={type.employmentTypeId}
              onChange={e =>
                changeEmploymentType(e.target.value, e.target.checked)
              }
            />
            <label htmlFor={type.employmentTypeId} className="filter-label">
              {type.label}
            </label>
          </li>
        ))}
      </ul>

      <hr className="divider" />

      <h1 className="filter-heading">Salary Range</h1>
      <ul className="filters-list">
        {salaryRangesList.map(range => (
          <li className="filter-item" key={range.salaryRangeId}>
            <input
              type="radio"
              name="salary"
              id={range.salaryRangeId}
              className="radio-input"
              onChange={() => changeSalaryRange(range.salaryRangeId)}
            />
            <label htmlFor={range.salaryRangeId} className="filter-label">
              {range.label}
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

// --- JOB CARD COMPONENT ---
const JobCard = ({job}) => (
  // We wrap this in a Link so it maps to the /jobs/:id route we made earlier
  <Link to={`/jobs/${job.id}`} className="nav-link">
    <li className="job-item">
      <div className="logo-title-location-container">
        <div className="logo-title-container">
          <img
            src={job.companyLogoUrl}
            alt="company logo"
            className="company-logo"
          />
          <div className="title-rating-container">
            <h1 className="job-title">{job.title}</h1>
            <div className="rating-container">
              <span className="star-icon">⭐</span>
              <p className="rating">{job.rating}</p>
            </div>
          </div>
        </div>

        <div className="location-package-container">
          <div className="location-employee-container">
            <div className="icon-text-container">
              <span className="icon">📍</span>
              <p className="location">{job.location}</p>
            </div>
            <div className="icon-text-container">
              <span className="icon">💼</span>
              <p className="employment-type">{job.employmentType}</p>
            </div>
          </div>
          <p className="package">{job.packagePerAnnum}</p>
        </div>
      </div>

      <hr className="divider" />

      <div className="description-container">
        <h1 className="description-heading">Description</h1>
        <p className="description-text">{job.jobDescription}</p>
      </div>
    </li>
  </Link>
)

// --- MAIN JOBS PAGE COMPONENT ---
const Jobs = () => {
  const [jobsList, setJobsList] = useState([])
  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial)
  const [searchInput, setSearchInput] = useState('')
  const [activeEmploymentTypes, setActiveEmploymentTypes] = useState([])
  const [activeSalaryRangeId, setActiveSalaryRangeId] = useState('')

  const getJobs = async () => {
    setApiStatus(apiStatusConstants.inProgress)
    const jwtToken = Cookies.get('jwt_token')

    // Join employment types with a comma as required by the API
    const employmentTypeStr = activeEmploymentTypes.join(',')

    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentTypeStr}&minimum_package=${activeSalaryRangeId}&search=${searchInput}`
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }

    try {
      const response = await fetch(apiUrl, options)
      if (response.ok) {
        const data = await response.json()
        const formattedData = data.jobs.map(eachJob => ({
          id: eachJob.id,
          title: eachJob.title,
          rating: eachJob.rating,
          location: eachJob.location,
          employmentType: eachJob.employment_type,
          packagePerAnnum: eachJob.package_per_annum,
          companyLogoUrl: eachJob.company_logo_url,
          jobDescription: eachJob.job_description,
        }))
        setJobsList(formattedData)
        setApiStatus(apiStatusConstants.success)
      } else {
        setApiStatus(apiStatusConstants.failure)
      }
    } catch (error) {
      setApiStatus(apiStatusConstants.failure)
    }
  }

  // Trigger API fetch whenever filters change
  useEffect(() => {
    getJobs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeEmploymentTypes, activeSalaryRangeId])

  // --- EVENT HANDLERS ---
  const onChangeSearchInput = event => setSearchInput(event.target.value)

  const onEnterSearchInput = event => {
    if (event.key === 'Enter') {
      getJobs()
    }
  }

  const onClickSearchButton = () => getJobs()

  const changeEmploymentType = (typeId, isChecked) => {
    if (isChecked) {
      setActiveEmploymentTypes([...activeEmploymentTypes, typeId])
    } else {
      setActiveEmploymentTypes(
        activeEmploymentTypes.filter(id => id !== typeId),
      )
    }
  }

  const changeSalaryRange = rangeId => setActiveSalaryRangeId(rangeId)

  // --- RENDER VIEWS ---
  const renderJobsListView = () => {
    const showJobsList = jobsList.length > 0

    return showJobsList ? (
      <ul className="jobs-list-container">
        {jobsList.map(job => (
          <JobCard key={job.id} job={job} />
        ))}
      </ul>
    ) : (
      <div className="no-jobs-container">
        <img
          src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
          alt="no jobs"
          className="no-jobs-image"
          style={{width: '300px', marginTop: '40px'}}
        />
        <h1
          className="no-jobs-heading"
          style={{color: '#fff', marginTop: '20px'}}
        >
          No Jobs Found
        </h1>
        <p className="no-jobs-description" style={{color: '#f1f5f9'}}>
          We could not find any jobs. Try other filters.
        </p>
      </div>
    )
  }

  const renderFailureView = () => (
    <div
      className="jobs-error-container"
      style={{textAlign: 'center', marginTop: '40px'}}
    >
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        style={{width: '300px'}}
      />
      <h1 style={{color: '#fff'}}>Oops! Something Went Wrong</h1>
      <p style={{color: '#f1f5f9'}}>
        We cannot seem to find the page you are looking for
      </p>
      <button type="button" className="retry-button" onClick={getJobs}>
        Retry
      </button>
    </div>
  )

  const renderLoadingView = () => (
    <div
      className="loader-container"
      data-testid="loader"
      style={{textAlign: 'center', marginTop: '50px'}}
    >
      <p className="loading-text">Loading Jobs...</p>
    </div>
  )

  const renderAllJobs = () => {
    switch (apiStatus) {
      case apiStatusConstants.success:
        return renderJobsListView()
      case apiStatusConstants.failure:
        return renderFailureView()
      case apiStatusConstants.inProgress:
        return renderLoadingView()
      default:
        return null
    }
  }

  return (
    <div className="app-container">
      <Header />
      <div className="jobs-page-content">
        <div className="sidebar">
          <ProfileSection />
          <hr className="divider" />
          <FiltersGroup
            changeEmploymentType={changeEmploymentType}
            changeSalaryRange={changeSalaryRange}
          />
        </div>

        <div className="main-content">
          <div className="search-input-container">
            <input
              type="search"
              className="search-input"
              placeholder="Search"
              value={searchInput}
              onChange={onChangeSearchInput}
              onKeyDown={onEnterSearchInput}
            />
            <button
              type="button"
              data-testid="searchButton"
              className="search-button"
              onClick={onClickSearchButton}
            >
              <BsSearch className="search-icon" />
            </button>
          </div>

          {renderAllJobs()}
        </div>
      </div>
    </div>
  )
}

export default Jobs
