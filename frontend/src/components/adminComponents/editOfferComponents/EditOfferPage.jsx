import React, {useCallback, useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    BackButtonSx,
    ButtonSx, CalendarSx,
    CenterBoxSx,
    DivStyle, DownBoxSx,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx,
    SignInButtonSx,
    TextFieldSx,
    TitleTypoSx
} from "./EditOfferPage.styles";
import {Box, Button, TextField, createTheme, ThemeProvider, Typography} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from "dayjs";

const themeCalendar = createTheme({
    components: {
        MuiPickersDay: {
            styleOverrides: {
                root: {
                    '&.Mui-selected': {
                        backgroundColor: '#ACD3A8',
                        color: '#FFFFFF',
                        '&:hover': {
                            backgroundColor: '#ACD3A8'
                        }
                    },
                    '&:hover': {
                        backgroundColor: '#8AB2A6',
                        color: '#FFFFFF'
                    },
                }
            }
        }
    }
});

const EditOfferPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userIdFromUrl = queryParams.get('id');
    const loggedInUserId = localStorage.getItem("adminId");

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const handleNavClick = (label) => {
        const routeMap = {
            "Obiective Turistice": "/admin",
            "Clasament": "/admin/leaderboard",
            "Statistici":"/admin/statistics"
        };

        const targetRoute = routeMap[label];
        if (targetRoute) {
            navigate(`${targetRoute}?id=${loggedInUserId}`, { state: location.state.person });
        }
    };
    const handleNavLogOut = useCallback(() => {
        localStorage.setItem('auth', 'false');
        localStorage.removeItem('adminId');
        localStorage.removeItem('token');
        navigate('/');
    }, [navigate]);
    useEffect(() => {
        // If the clientId in the URL doesn't match the logged-in clientId, log out
        if (!loggedInUserId || userIdFromUrl !== loggedInUserId) {
            handleNavLogOut();
        }
    }, [userIdFromUrl, loggedInUserId, handleNavLogOut]);

    const [offer, setOffer] = useState(null);
    const [discount, setDiscount] = useState(0);

    useEffect(() => {
        axios.get(`http://localhost:8080/offer/findById_objective/${location.state.attraction.id}`, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setOffer(response.data);
            setDiscount(response.data.discount);
        }).catch((error) => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la găsirea ofertei.");
        });
    }, [location.state]);

    const handleEditOffer = async () => {
        if (discount === null) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else {
            const data = {
                offer: offer,
                discount: discount
            }

            await axios.put(`http://localhost:8080/offer/editOffer`, data, {
                headers: {
                    "content-type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);

                setTimeout(() => {
                    navigate(`/admin?id=${loggedInUserId}`, {state: location.state.person});
                }, 1000);

            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data);
            });
        }
    };

    const handleBack = () => {
        navigate(`/admin?id=${loggedInUserId}`, {state: location.state.person});
    };

    return (
        <div className="editOfferPage" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament", "Statistici"].map((label) => {
                        const routeMap = {
                            "Obiective Turistice": "/admin",
                            "Clasament": "/admin/leaderboard",
                            "Statistici":"/admin/statistics"
                        };

                        const route = routeMap[label];
                        const isActive = location.pathname === route;

                        return (
                            <Button
                                key={label}
                                sx={{
                                    ...NavButtonSx,
                                    ...(isActive && { background: "#3E3F5B" })
                                }}
                                onClick={() => handleNavClick(label)}
                            >
                                {label}
                            </Button>
                        );
                    })}
                </Box>
                {/* Right: Sign In */}
                <Button sx={SignInButtonSx} onClick={handleNavLogOut}>Deconectează-te</Button>
            </Box>
            <Box sx={CenterBoxSx}>
                <Button sx={BackButtonSx} onClick={handleBack}>{"< Înapoi"}</Button>
                <Typography sx={TitleTypoSx}>
                    Editează oferta obiectivului turistic: {location.state.attraction.name}
                </Typography>
                <Box sx={DownBoxSx}>
                    <TextField
                        id="discountField"
                        label="Reducere (%)"
                        name="discountField"
                        required
                        value={discount}
                        type="number"
                        variant="outlined"
                        inputProps={{ min: 0, step: "1" }}
                        onChange={(e) => {
                            const value = e.target.value;
                            if (/^\d*$/.test(value) && Number(value) >= 0 && Number(value) <= 100) {
                                setDiscount(value);
                            }
                        }}
                        sx={TextFieldSx}
                    />
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <ThemeProvider theme={themeCalendar}>
                            <DatePicker
                                label="Data de început a ofertei *"
                                value={offer ? dayjs(offer.startDate) : null}
                                enableAccessibleFieldDOMStructure={false}
                                readOnly
                                slots={{ textField: TextField }}
                                slotProps={{
                                    textField: {
                                        variant: "outlined",
                                        sx: CalendarSx
                                    }
                                }}
                            />
                        </ThemeProvider>
                        <ThemeProvider theme={themeCalendar}>
                            <DatePicker
                                label="Data de sfârșit a ofertei *"
                                value={offer ? dayjs(offer.endDate) : null}
                                enableAccessibleFieldDOMStructure={false}
                                readOnly
                                slots={{ textField: TextField }}
                                slotProps={{
                                    textField: {
                                        variant: "outlined",
                                        sx: CalendarSx
                                    }
                                }}
                            />
                        </ThemeProvider>
                    </LocalizationProvider>
                    <Button sx={ButtonSx} onClick={handleEditOffer}>Salvează oferta editată</Button>
                </Box>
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

export default EditOfferPage;