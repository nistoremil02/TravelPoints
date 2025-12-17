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
} from "./AddOfferPage.styles";
import {Box, Button, TextField, createTheme, ThemeProvider, Typography} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";
import dayjs from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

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

const AddOfferPage = () => {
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

    const [discount, setDiscount] = useState(0);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

    const handleAddOffer = async () => {
        if (discount === null || startDate === null || endDate === null) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else if (!startDate.isBefore(endDate)) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Data de început trebuie să fie înaintea datei de sfârșit.");
        } else if (startDate.isBefore(dayjs(), 'day')) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Data de început nu poate fi in trecut.");
        } else {
            const data = {
                discount: discount,
                startDate: startDate.toDate(),
                endDate: endDate.toDate(),
                id_objective: location.state.attraction.id
            }

            await axios.post(`http://localhost:8080/offer/addOffer`, data, {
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
        <div className="addOfferPage" style={DivStyle}>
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
                    Adaugă ofertă obiectivului turistic: {location.state.attraction.name}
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
                                value={startDate}
                                enableAccessibleFieldDOMStructure={false}
                                onChange={(newValue) => setStartDate(newValue)}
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
                                value={endDate}
                                enableAccessibleFieldDOMStructure={false}
                                onChange={(newValue) => setEndDate(newValue)}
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
                    <Button sx={ButtonSx} onClick={handleAddOffer}>Adaugă oferta</Button>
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

export default AddOfferPage;