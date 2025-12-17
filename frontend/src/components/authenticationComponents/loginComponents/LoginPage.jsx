import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import {ButtonSx, CenterBoxSx, DivStyle, ForgotPasswordTypoSx, TextFieldSx, TitleTypoSx, BackButtonSx} from "./LoginPage.styles";
import {Box, Button, TextField, Typography} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";

const LoginPage = () => {
    const navigate = useNavigate();

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const emailRegex = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$/;
    const [wrongEmailFormat, setWrongEmailFormat] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async () => {
        if (email === "" || password === "") {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else if (wrongEmailFormat) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Formatul email-ului nu este corect.");
        } else {
            const person = {
                email: email,
                password: password
            }

            await axios.post(`http://localhost:8080/auth/login`, person, {
                headers: {
                    "content-type": "application/json"
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data.msg);

                setTimeout(() => {
                    localStorage.setItem('auth', 'true');
                    localStorage.setItem("token", response.data.token);
                    if (response.data.person.role === "turist") {
                        localStorage.setItem('touristId', response.data.person.id);
                        localStorage.setItem("notifications", JSON.stringify([]));
                        localStorage.setItem("newNotification", "false");
                        navigate(`/tourist?id=${response.data.person.id}`, {state: response.data.person});
                    } else {
                        localStorage.setItem('adminId', response.data.person.id);
                        navigate(`/admin?id=${response.data.person.id}`, {state: response.data.person});
                    }
                }, 1000);

            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data.msg);
            });
        }
    };

    const handleRegister = () => {
        navigate("/register");
    };

    const handleForgotPassword = () => {
        navigate("/forgotPassword");
    };

    const handleBack = () => {
        navigate(`/`);
    };

    return (
        <div className="loginPage" style={DivStyle}>
            <Box sx={CenterBoxSx}>
                <Button sx={BackButtonSx} onClick={handleBack}>{"< Înapoi"}</Button>
                <Typography sx={TitleTypoSx}>
                    Autentificare
                </Typography>
                <TextField
                    id="emailField"
                    label="Email"
                    name="emailField"
                    required
                    value={email}
                    variant="outlined"
                    onChange={(e) => {
                        const inputEmail = e.target.value;
                        setEmail(inputEmail);
                        if (inputEmail === "") {
                            setWrongEmailFormat(false);
                        } else if (!emailRegex.test(inputEmail)) {
                            setWrongEmailFormat(true);
                        } else {
                            setWrongEmailFormat(false);
                        }
                    }}
                    error={wrongEmailFormat}
                    helperText={wrongEmailFormat ? "Formatul email-ului nu este corect." : " "}
                    sx={{...TextFieldSx, marginTop: "40px"}}
                />
                <TextField
                    id="passwordField"
                    type="password"
                    label="Parolă"
                    name="passwordField"
                    required
                    value={password}
                    variant="outlined"
                    onChange={(e) => setPassword(e.target.value)}
                    sx={{...TextFieldSx, marginTop: "17px"}}
                />
                <Typography sx={{...ForgotPasswordTypoSx, marginTop: "22px"}} onClick={handleForgotPassword}>
                    Ai uitat parola?
                </Typography>
                <Button sx={{...ButtonSx, marginTop: "25px"}} onClick={handleLogin}>
                    Autentifică-te
                </Button>
                <Button sx={{...ButtonSx, marginTop: "20px"}} onClick={handleRegister}>
                    Înregistrează-te
                </Button>
            </Box>
            <CustomizedSnackbars
                open={open}
                severity={severity}
                message={message}
                onClose={handleCloseSnackbar}
            />
        </div>
    );
}

export default LoginPage;