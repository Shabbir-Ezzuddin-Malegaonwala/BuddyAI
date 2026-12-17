import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import Home from './pages/Home'
import getCurrentUser from './features/getCurrentUser'
import api from '../utils/axios'
import { setAuthChecked, setUserdata } from './redux/userSlice'

function App() {

const dispatch=useDispatch()
useEffect(()=>{
  const getUser=async ()=>{
    let data=await getCurrentUser()
    if(!data && import.meta.env.DEV){
      try {
        const res=await api.post("/api/auth/dev-login")
        data=res.data
      } catch (error) {
        console.log(error)
      }
    }
    dispatch(setUserdata(data))
    dispatch(setAuthChecked(true))
  }
  getUser()
},[dispatch])

  return (
   <>
   <Home/>
   </>
  )
}

export default App
