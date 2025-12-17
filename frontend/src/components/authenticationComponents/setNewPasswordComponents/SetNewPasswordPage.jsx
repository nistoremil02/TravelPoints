import React, {useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {ButtonSx, CenterBoxSx, DivStyle, TextFieldSx, TitleTypoSx} from "./SetNewPasswordPage.styles";
import {Box, Button, TextField, Typography} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";

const SetNewPasswordPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const tokenFromUrl = queryParams.get('token');

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    const [password, setPassword] = useState("");
    const [wrongPasswordFormat, setWrongPasswordFormat] = useState(false);
    const [wrongConfirmPassword, setWrongConfirmPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleResetPassword = async () => {
        if (password === "" || confirmPassword === "") {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else if (wrongPasswordFormat) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Noua parolă trebuie să aibă cel puțin 8 caractere, o literă mare și un număr.");
        } else if (wrongConfirmPassword) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Noua parolă și confirmarea parolei nu coincid.");
        } else {
            const data = {
                token: tokenFromUrl,
                newPassword: password,
                confirmPassword: confirmPassword
            };

            await axios.post(`http://localhost:8080/auth/resetPassword`, data, {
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

    return (
        <div className="setNewPasswordPagePage" style={DivStyle}>
            <Box sx={CenterBoxSx}>
                <Typography sx={TitleTypoSx}>
                    Setează o parolă nouă
                </Typography>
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
                    sx={{...TextFieldSx, marginTop: "40px"}}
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
                    helperText={wrongConfirmPassword ? "Noua parolă și confirmarea parolei nu coincid." : " "}
                    sx={{...TextFieldSx, marginTop: "17px"}}
                />
                <Button sx={{...ButtonSx, marginTop: "40px"}} onClick={handleResetPassword}>
                    Resetează parolă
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

export default SetNewPasswordPage;