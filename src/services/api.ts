import axios from 'axios';

const api = axios.create({
  // No emulador Android use 10.0.2.2
  // No celular físico use o seu IP (ex: 192.168.x.x)
  baseURL: 'http://10.0.2.2:3000', 
});

export default api;