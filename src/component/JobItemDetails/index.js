import {useState, useEffect} from 'react'
import Cookies from 'js-cookie'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

const JobItemDetails = props => {
  const [jobData, setJobData] = useState({})
  const [similarJobsData, setSimilarJobsData] = useState([])
  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial)

  // We extract the dynamic ID from the router props
  const {match} = props
  const {params} = match
  const {id} = params

  const getJobData = async () => {
    setApiStatus(apiStatusConstants.inProgress)
    const jwtToken = Cookies.get('jwt_token')
    const apiUrl = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    try {
      const response = await fetch(apiUrl, options)
      if (response.ok === true) {
        const data = await response.json()

        // Formatting Job Details
        const updatedJobDetails = {
          companyLogoUrl: data.job_details.company_logo_url,
          companyWebsiteUrl: data.job_details.company_website_url,
          employmentType: data.job_details.employment_type,
          id: data.job_details.id,
          jobDescription: data.job_details.job_description,
          location: data.job_details.location,
          packagePerAnnum: data.job_details.package_per_annum,
          rating: data.job_details.rating,
          title: data.job_details.title,
          skills: data.job_details.skills.map(eachSkill => ({
            imageUrl: eachSkill.image_url,
            name: eachSkill.name,
          })),
          lifeAtCompany: {
            description: data.job_details.life_at_company.description,
            imageUrl: data.job_details.life_at_company.image_url,
          },
        }

        // Formatting Similar Jobs
        const updatedSimilarJobs = data.similar_jobs.map(eachSimilarJob => ({
          companyLogoUrl: eachSimilarJob.company_logo_url,
          employmentType: eachSimilarJob.employment_type,
          id: eachSimilarJob.id,
          jobDescription: eachSimilarJob.job_description,
          location: eachSimilarJob.location,
          rating: eachSimilarJob.rating,
          title: eachSimilarJob.title,
        }))

        setJobData(updatedJobDetails)
        setSimilarJobsData(updatedSimilarJobs)
        setApiStatus(apiStatusConstants.success)
      } else {
        setApiStatus(apiStatusConstants.failure)
      }
    } catch (error) {
      setApiStatus(apiStatusConstants.failure)
    }
  }

  // Re-fetch data if the ID changes (e.g. clicking a similar job)
  useEffect(() => {
    getJobData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const renderLoadingView = () => (
    <div className="loader-container" data-testid="loader">
      <p className="loading-text">Loading Details...</p>
    </div>
  )

  const renderFailureView = () => (
    <div className="failure-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="failure-image"
      />
      <h1 className="failure-heading">Oops! Something Went Wrong</h1>
      <p className="failure-description">
        We cannot seem to find the page you are looking for.
      </p>
      <button type="button" className="retry-button" onClick={getJobData}>
        Retry
      </button>
    </div>
  )

  const renderJobDetailsView = () => {
    const {
      companyLogoUrl,
      companyWebsiteUrl,
      employmentType,
      jobDescription,
      location,
      packagePerAnnum,
      rating,
      title,
      skills,
      lifeAtCompany,
    } = jobData

    return (
      <div className="job-details-view-container">
        {/* Main Job Card */}
        <div className="job-details-card">
          <div className="logo-title-container">
            <img
              src={companyLogoUrl}
              alt="job details company logo"
              className="company-logo"
            />
            <div className="title-rating-container">
              <h1 className="job-title">{title}</h1>
              <div className="rating-container">
                <span className="star-icon">⭐</span>
                <p className="rating">{rating}</p>
              </div>
            </div>
          </div>

          <div className="location-package-container">
            <div className="location-employee-container">
              <div className="icon-text-container">
                <span className="icon">📍</span>
                <p className="location">{location}</p>
              </div>
              <div className="icon-text-container">
                <span className="icon">💼</span>
                <p className="employment-type">{employmentType}</p>
              </div>
            </div>
            <p className="package">{packagePerAnnum}</p>
          </div>

          <hr className="divider" />

          <div className="description-header-container">
            <h1 className="details-heading">Description</h1>
            <a
              href={companyWebsiteUrl}
              target="_blank"
              rel="noreferrer"
              className="visit-link"
            >
              Visit ↗
            </a>
          </div>
          <p className="details-description">{jobDescription}</p>

          {/* Skills Section */}
          <h1 className="details-heading">Skills</h1>
          <ul className="skills-list">
            {skills.map(skill => (
              <li className="skill-item" key={skill.name}>
                <img
                  src={skill.imageUrl}
                  alt={skill.name}
                  className="skill-image"
                />
                <p className="skill-name">{skill.name}</p>
              </li>
            ))}
          </ul>

          {/* Life at Company Section */}
          <h1 className="details-heading">Life at Company</h1>
          <div className="life-at-company-container">
            <p className="details-description life-description">
              {lifeAtCompany.description}
            </p>
            <img
              src={lifeAtCompany.imageUrl}
              alt="life at company"
              className="life-image"
            />
          </div>
        </div>

        {/* Similar Jobs Section */}
        <h1 className="similar-jobs-heading">Similar Jobs</h1>
        <ul className="similar-jobs-list">
          {similarJobsData.map(eachJob => (
            <li className="similar-job-card" key={eachJob.id}>
              <div className="logo-title-container">
                <img
                  src={eachJob.companyLogoUrl}
                  alt="similar job company logo"
                  className="similar-company-logo"
                />
                <div className="title-rating-container">
                  <h1 className="similar-job-title">{eachJob.title}</h1>
                  <div className="rating-container">
                    <span className="star-icon">⭐</span>
                    <p className="rating">{eachJob.rating}</p>
                  </div>
                </div>
              </div>

              <h1 className="details-heading similar-desc-heading">
                Description
              </h1>
              <p className="details-description">{eachJob.jobDescription}</p>

              <div className="location-employee-container similar-loc-emp">
                <div className="icon-text-container">
                  <span className="icon">📍</span>
                  <p className="location">{eachJob.location}</p>
                </div>
                <div className="icon-text-container">
                  <span className="icon">💼</span>
                  <p className="employment-type">{eachJob.employmentType}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  const renderJobDetails = () => {
    switch (apiStatus) {
      case apiStatusConstants.success:
        return renderJobDetailsView()
      case apiStatusConstants.failure:
        return renderFailureView()
      case apiStatusConstants.inProgress:
        return renderLoadingView()
      default:
        return null
    }
  }

  return (
    <div className="job-details-page-container">
      <Header />
      <div className="job-details-content">{renderJobDetails()}</div>
    </div>
  )
}

export default JobItemDetails
