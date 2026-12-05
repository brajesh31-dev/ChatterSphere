import { useState } from "react";
import "boxicons";
import Login from "../components/Login";
import Signup from "../components/Signup";




const Auth = () => {

  const [component, setComponent] = useState("Login");
  const [passShow, setpassShow] = useState(false);

  return (
    <>
      <main className="h-[100vh] w-[100%] flex  items-center justify-center bg-slate-900 ">
        <div className=" min-h-[80%] lg:w-[60%] bg-slate-950 p-12 rounded-3xl flex flex-col justify-center items-center transition duration-500 ease-in-out  relative text-slate-100 font-semibold">
          <div className="absolute top-4 lg:top-6 ">
            <div className="flex justify-between items-center my-4 ">
              <h1 className="text-2xl sm:text-4xl font-bold mx-4">
                ChatterSphere
              </h1>
              <box-icon
                name="message-square-dots"
                size="lg"
                type="solid"
                color="#80f384"
              />
            </div>
            <div className="relative mx-auto flex w-fit">
              <div
                className={`rounded-lg py-4 px-9 m-1 h-[85%] w-[42%] bg-green-400 absolute -z-5 transition-transform duration-500 ease-in-out ${
                  component == "Login" ? "translate-x-0" : "translate-x-full"
                }  `}
              ></div>

              <button
                className={"rounded-lg py-4 px-8 z-20 " + (component === "Login" ? "text-slate-950" : "text-slate-100")}
                onClick={() => {
                  setComponent("Login");
                }}
              >
                Login
              </button>
              <button
                className={"rounded-lg py-4 px-8 z-20 " + (component === "Signup" ? "text-slate-950" : "text-slate-100")}
                onClick={() => {
                  setComponent("Signup");
                }}
              >
                Signup
              </button>
            </div>
          </div>

          {component == "Login" && (
            <Login
              setComponent={setComponent}
              passShow={passShow}
              setpassShow={setpassShow}
            />
          )}
          {component == "Signup" && (
            <Signup
              setComponent={setComponent}
              passShow={passShow}
              setpassShow={setpassShow}
            />
          )}
        </div>
      </main>
      <footer className="bg-slate-900 px-4 pb-4 text-center text-sm text-slate-200">Maintained by Brajesh Kumar, also known online as Brajesh, brajesh31 and brajesh31-dev. <a className="underline" href="https://github.com/brajesh31-dev">GitHub</a> · <a className="underline" href="https://brajesh31.com">Portfolio</a></footer>
    </>
  );
};

export default Auth;
