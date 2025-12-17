import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import {ButtonSx, CenterBoxSx, DivStyle, HaveAnAccountTypoSx, TextFieldSx, TitleTypoSx, BackButtonSx} from "./RegisterPage.styles";
import {Box, Button, TextField, Typography} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";

const RegisterPage = () => {
    const navigate = useNavigate();

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const [name, setName] = useState("");
    const emailRegex = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$/;
    const [wrongEmailFormat, setWrongEmailFormat] = useState(false);
    const [email, setEmail] = useState("");
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    const [password, setPassword] = useState("");
    const [wrongPasswordFormat, setWrongPasswordFormat] = useState(false);
    const [wrongConfirmPassword, setWrongConfirmPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleRegister = async () => {
        if (name === "" || email === "" || password === "" || confirmPassword === "") {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else if (wrongEmailFormat) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Formatul email-ului nu este corect.");
        } else if (wrongPasswordFormat) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Parola trebuie să aibă cel puțin 8 caractere, o literă mare și un număr.");
        } else if (wrongConfirmPassword) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Parola și confirmarea parolei nu coincid.");
        } else {
            const person = {
                name: name,
                email: email,
                password: password,
                confirmPassword: confirmPassword
            };

            await axios.post(`http://localhost:8080/auth/register`, person, {
                headers: {
                    "content-type": "application/json"
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);

                setTimeout(() => {
                    navigate(`/login`);
                }, 1000);

            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data);
            });
        }
    };

    const handleHaveAnAccount = () => {
        navigate("/login");
    };

    const handleBack = () => {
        navigate(`/`);
    };

    return (
        <div className="registerPage" style={DivStyle}>
            <Box sx={CenterBoxSx}>
                <Button sx={BackButtonSx} onClick={handleBack}>{"< Înapoi"}</Button>
                <Typography sx={TitleTypoSx}>
                    Înregistrare
                </Typography>
                <TextField
                    id="nameField"
                    label="Nume"
                    name="nameField"
                    required
                    value={name}
                    variant="outlined"
                    onChange={(e) => setName(e.target.value)}
                    sx={{...TextFieldSx, marginTop: "40px"}}
                />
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
                    onChange={(e) => {
                        const inputPassword = e.target.value;
                        setPassword(inputPassword);
                        if (inputPassword === "") {
                            setWrongPasswordFormat(false);
                        } else if (!passwordRegex.test(inputPassword)) {
                            setWrongPasswordFormat(true);
                        } else {
                            setWrongPasswordFormat(false);
                        }
                    }}
                    error={wrongPasswordFormat}
                    helperText={wrongPasswordFormat ? "Parola trebuie să aibă cel puțin 8 caractere, o literă mare și un număr." : " "}
                    sx={{...TextFieldSx, marginTop: "17px"}}
                />
                <TextField
                    id="confirmPasswordField"
                    type="password"
                    label="Confirmă parola"
                    name="confirmPasswordField"
                    required
                    value={confirmPassword}
                    variant="outlined"
                    onChange={(e) => {
                        const inputConfirmPassword = e.target.value;
                        setConfirmPassword(inputConfirmPassword);
                        if (inputConfirmPassword === "") {
                            setWrongConfirmPassword(false);
                        } else if (!(password === inputConfirmPassword)) {
                            setWrongConfirmPassword(true);
                        } else {
                            setWrongConfirmPassword(false);
                        }
                    }}
                    error={wrongConfirmPassword}
                    helperText={wrongConfirmPassword ? "Parola și confirmarea parolei nu coincid." : " "}
                    sx={{...TextFieldSx, marginTop: "17px"}}
                />
                <Typography sx={HaveAnAccountTypoSx} onClick={handleHaveAnAccount}>
                    Ai deja un cont?
                </Typography>
                <Button sx={{...ButtonSx, marginTop: "25px"}} onClick={handleRegister}>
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

export default RegisterPage;