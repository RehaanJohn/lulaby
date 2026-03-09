import React from "react";
import { auth, provider } from "./firebase";
import { signInWithPopup } from "firebase/auth";

function App() {

  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      console.log(result.user);
      alert("Login successful");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div style={{textAlign:"center", marginTop:"200px"}}>
      <h1>Financial AI Dashboard</h1>

      <button onClick={handleLogin}>
        Sign in with Google
      </button>
    </div>
  );
}

export default App;