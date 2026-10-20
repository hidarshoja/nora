import { Toaster } from 'react-hot-toast'
import { RouterProvider } from 'react-router-dom'
import './App.css'
import CacheBuster from 'react-cache-buster';
import { router } from './routes.jsx'

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'

function App() {
  return (
    <CacheBuster
      version={APP_VERSION}
      isEnabled={import.meta.env.PROD}
      isVerboseMode={false}
      metaFileDirectory={'.'}
    >
      <div dir='rtl' className='font-YekanBakh-Regular text-sm'>
        <RouterProvider router={router} />
      </div>
      <Toaster
        position="top-right"
        reverseOrder={false}
      />
    </CacheBuster>
  )
}

export default App
