import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import Candidate from "./pages/Candidate";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import SignIn from "./pages/SignIn";
import StudentWorkspace from "./pages/StudentWorkspace";

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/signin" component={SignIn} />
    <Route path="/dashboard/messages" component={Dashboard} />
    <Route path="/dashboard/profile" component={Dashboard} />
    <Route path="/dashboard" component={Dashboard} />
    <Route path="/student" component={StudentWorkspace} />
    <Route path="/candidate/:id" component={Candidate} />
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch>;
}

function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster/><Router/></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
export default App;
