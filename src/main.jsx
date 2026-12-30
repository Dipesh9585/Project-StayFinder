
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from 'react-oidc-context'
import App from './App'
import './styles.css'

const cognitoAuthConfig = {
  authority: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_wei1Q9279',

  client_id: 'ekgd499a18vlomt77l3aqrfdc',
  
  // Automatically selects localhost or Amplify URL
  redirect_uri: `${window.location.origin}/`,

  post_logout_redirect_uri: `${window.location.origin}/`,

  response_type: 'code',

  scope: 'email openid phone',
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider {...cognitoAuthConfig}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
)
