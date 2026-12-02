import axios from 'axios';

const interviewApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const errMsg = (err: any, fallback = 'Something went wrong. Please try again.') => {
  return err?.response?.data?.message || err?.message || fallback;
};

export default interviewApi;
