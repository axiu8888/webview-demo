
import axios from 'axios'





const http = axios.create({
  baseURL: 'http://127.0.0.1',
  timeout: 60_000
})

export default http


