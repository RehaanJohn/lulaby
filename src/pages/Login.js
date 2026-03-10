import { auth, provider } from "../firebase";
import { signInWithPopup } from "firebase/auth";

function Login() {

  const login = async () => {
    try {
      await signInWithPopup(auth, provider);
      window.location.href = "/dashboard";
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div style={{textAlign:"center", marginTop:"200px"}}>
      <h1>Financial AI Dashboard</h1>
      <button onClick={login}>Sign in with Google</button>
    </div>
  );
}

export default Login;