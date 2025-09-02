import './App.css';
import {Routes,Route} from 'react-router-dom'
import Home from "./pages/Home";
import Bookings from "./pages/Bookings";
import Vehicles from './pages/Vehicles';


function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/bookings" element={<Bookings />} />
      <Route path="/vehicles" element={<Vehicles />} />
    </Routes>
  );
}


export default App
