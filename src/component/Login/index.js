import {useState} from 'react'
import Cookies from 'js-cookie'
import {Redirect} from 'react-router-dom'
import './index.css'

const Login = props => {
  // 1. Use State instead of document.getElementById
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showSubmitError, setShowSubmitError] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const onChangeUsername = event => setUsername(event.target.value)
  const onChangePassword = event => setPassword(event.target.value)

  const onSubmitSuccess = jwtToken => {
    const {history} = props

    // 2. Cookie needs 3 arguments to pass the test
    Cookies.set('jwt_token', jwtToken, {
      expires: 30,
      path: '/',
    })

    // 3. Use history.replace instead of window.location
    history.replace('/')
  }

  const onSubmitFailure = apiError => {
    setShowSubmitError(true)
    setErrorMsg(errorMsg)
  }

  const submitForm = async event => {
    event.preventDefault()
    const userDetails = {username, password}
    // 4. Remove the CORS proxy, tests expect the raw URL
    const url = 'https://apis.ccbp.in/login'
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }

    const response = await fetch(url, options)
    const data = await response.json()
    if (response.ok === true) {
      onSubmitSuccess(data.jwt_token)
    } else {
      onSubmitFailure(data.error_msg)
    }
  }

  // 5. Redirect if already logged in
  const jwtToken = Cookies.get('jwt_token')
  if (jwtToken !== undefined) {
    return <Redirect to="/" />
  }

  return (
    <div className="bg-login">
      <form onSubmit={submitForm} className="login-card">
        <img
          src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
          alt="website logo"
        />
        <div className="input-box">
          <label htmlFor="username">USERNAME</label>
          <input
            type="text"
            id="username"
            placeholder="USERNAME"
            value={username}
            onChange={onChangeUsername}
          />
        </div>
        <div className="input-box">
          <label htmlFor="password">PASSWORD</label>
          <input
            type="password"
            id="password"
            placeholder="PASSWORD"
            value={password}
            onChange={onChangePassword}
          />
        </div>

        <button type="submit">Login</button>

        {/* 6. Display the error message on the screen */}
        {showSubmitError && <p className="error-message">*{errorMsg}</p>}
      </form>
    </div>
  )
}

export default Login
