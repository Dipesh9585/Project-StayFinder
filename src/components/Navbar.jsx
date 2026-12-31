
const handleLogout = async () => {
  try {
    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      logout_uri: REDIRECT_URI,
    })

    // Clear the local login session
    await auth.removeUser()

    // Redirect to Cognito logout endpoint
    window.location.href = `${COGNITO_DOMAIN}/logout?${params.toString()}`
  } catch (error) {
    console.error('Logout failed:', error)
    alert('Logout failed. Please try again.')
  }
}
