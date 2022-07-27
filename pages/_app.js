import '../styles/globals.scss'
import 'react-toastify/dist/ReactToastify.css';
import { AppWrapper } from '../context/AppContext';
function Application({ Component, pageProps }) {
  return (
    <AppWrapper>
      <Component {...pageProps} />
    </AppWrapper>
  )
}

export default Application
