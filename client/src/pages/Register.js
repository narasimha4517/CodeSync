import { useState } from "react";
import axios from "axios";

function Register() {
  const [data, setData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleSubmit = async () => {
    const res = await axios.post(
      "http://localhost:5000/api/auth/register",
      data
    );

    alert(res.data.msg);
  };

  return (
    <div>
      <h2>Register</h2>

      <input placeholder="Name"
      onChange={(e)=>setData({...data,name:e.target.value})} />

      <input placeholder="Email"
      onChange={(e)=>setData({...data,email:e.target.value})} />

      <input placeholder="Password"
      onChange={(e)=>setData({...data,password:e.target.value})} />

      <button onClick={handleSubmit}>Register</button>
    </div>
  );
}

export default Register;