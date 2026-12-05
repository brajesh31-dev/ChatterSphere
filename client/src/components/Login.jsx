import PropTypes from "prop-types";
import "boxicons";
import axios from "axios";
import { useFormik } from "formik";
import { LoginSchema } from "../Schema/Schema";
import {useNavigate} from "react-router-dom"
import { apiUrl } from "../../services/apiJson";


const Login = ({ setComponent, passShow, setpassShow }) => {
  const navigate = useNavigate()
  const submitHandler = async (Userdata) => {
    try {
      const res = await axios.post(
        `${apiUrl}/api/v1/login`,
        Userdata,
        {withCredentials:true}
      );
 
      localStorage.setItem("token", res.data.data.token)
      if(res.data.data.profileSetup){
        navigate("/chat")
      }else{navigate("/profile")}


    } catch (error) {
      console.error("Sign-in failed", error.response?.status);
    }
  };

  const { errors, touched, values, handleBlur, handleChange, handleSubmit } =
    useFormik({
      initialValues: {
        Email: "",
        Password: "",
      },
      validationSchema: LoginSchema,
      onSubmit: (values, { resetForm }) => {
        submitHandler(values);
        resetForm();
      },
    });
  return (
    <div className="flex-col items-center justify-center   lg:mt-10 ">
      <form
        action=""
        className="flex flex-col items-center"
        onSubmit={handleSubmit}
      >
        <div className="p-2  w-full">
          <input
            name="Email" aria-label="Email" autoComplete="email"
            type="email"
            placeholder="Email"
            value={values.Email}
            onBlur={handleBlur}
            onChange={handleChange}
            className=" bg-slate-800 rounded-md  p-2 outline-none w-[95%]"
          />
          {errors.Email && touched.Email ? (
            <p className="text-red-500 font-semibold">{errors.Email}</p>
          ) : null}
        </div>

        <div className="p-2 w-full">
          <div className="flex items-center justify-center bg-slate-800  rounded-md  p-2  w-[95%]">
            <input
              name="Password" aria-label="Password" autoComplete="current-password"
              type={passShow ? "text" : "password"}
              placeholder="Password"
              value={values.Password}
              onBlur={handleBlur}
              onChange={handleChange}
              className="outline-none bg-slate-800 mr-2 w-[90%]"
            />

            {passShow ? (
              <box-icon
                name="show"
                color="#475569"
                onClick={() => {
                  setpassShow(!passShow);
                }}
              />
            ) : (
              <box-icon
                name="hide"
                color="#475569"
                onClick={() => {
                  setpassShow(!passShow);
                }}
              />
            )}
          </div>

          {errors.Password && touched.Password ? (
            <p className="text-red-500 font-semibold">{errors.Password}</p>
          ) : null}
        </div>
        <button type="submit" className="bg-green-400 text-slate-950 rounded-md m-2 p-3 w-4/5">
          Login
        </button>
      </form>

      <div className="flex justify-center mt-2 text-sm ">
        <p className="pr-2">Don&apos;t have an account? </p>
        <button
          onClick={() => {
            setComponent("Signup");
          }}
        >
          Signup
        </button>
      </div>
    </div>
  );
};

Login.propTypes = { setComponent: PropTypes.func.isRequired, passShow: PropTypes.bool.isRequired, setpassShow: PropTypes.func.isRequired }; export default Login;