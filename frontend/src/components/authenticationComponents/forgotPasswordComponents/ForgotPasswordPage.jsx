import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import {ButtonSx, CenterBoxSx, DivStyle, TextFieldSx, TitleTypoSx, BackButtonSx} from "./ForgotPasswordPage.styles";
import {Box, Button, TextField, Typography} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";

const ForgotPasswordPage = () => {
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

    const handleSendEmail = async () => {
        if (email === "") {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else if (wrongEmailFormat) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Formatul email-ului nu este corect.");
        } else {
            const data = { email: email }

            await axios.post(`http://localhost:8080/auth/forgotPassword`, data, {
                headers: {
                    "content-type": "application/json"
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);
            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data);
            });
        }
    };

    const handleBack = () => {
        navigate(`/login`);
    };

    return (
        <div className="forgotPasswordPage" style={DivStyle}>
            <Box sx={CenterBoxSx}>
                <Button sx={BackButtonSx} onClick={handleBack}>{"< Înapoi"}</Button>
                <Typography sx={TitleTypoSx}>
                    Resetare parolă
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
                <Button sx={{...ButtonSx, marginTop: "40px"}} onClick={handleSendEmail}>
                    Trimite email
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

export default ForgotPasswordPage;