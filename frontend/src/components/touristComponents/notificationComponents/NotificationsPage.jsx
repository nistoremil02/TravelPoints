import React, {useCallback, useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    CenterBoxSx,
    DivStyle, DownBoxSx,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx,
    SignInButtonSx,
    TitleTypoSx
} from "./NotificationsPage.styles";
import {
    Box,
    Button, Card, CardContent,
    Typography
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import { Client } from '@stomp/stompjs';

const NotificationsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userIdFromUrl = queryParams.get('id');
    const loggedInUserId = localStorage.getItem("touristId");

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const handleNavClick = (label) => {
        const routeMap = {
            "Obiective Turistice": "/tourist",
            "Clasament": "/tourist/leaderboard",
            "Favorite": "/tourist/wishlist",
            "Notificări": "/tourist/notifications",
            "Obiective din apropiere": "/tourist/nearbyAttractions"
        };

        const targetRoute = routeMap[label];
        if (targetRoute) {
            navigate(`${targetRoute}?id=${loggedInUserId}`, { state: location.state });
        }
    };
    const handleNavLogOut = useCallback(() => {
        localStorage.setItem('auth', 'false');
        localStorage.removeItem('touristId');
        localStorage.removeItem('token');
        navigate('/');
    }, [navigate]);
    useEffect(() => {
        // If the clientId in the URL doesn't match the logged-in clientId, log out
        if (!loggedInUserId || userIdFromUrl !== loggedInUserId) {
            handleNavLogOut();
        } else {
            localStorage.setItem("newNotification", "false");
        }
    }, [userIdFromUrl, loggedInUserId, handleNavLogOut]);

    const [notifications, setNotifications] = useState(() => {
        try {
            const stored = localStorage.getItem("notifications");
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        const client2 = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('Connected to STOMP server 2');

                client2.subscribe('/topic/notification/' + loggedInUserId, (message) => {
                    if (message.body) {
                        console.log('Received notification:', JSON.parse(message.body));
                        const newNotif = JSON.parse(message.body);

                        const updatedNotifs = [...notifications, newNotif];
                        setNotifications(updatedNotifs); // update UI
                        localStorage.setItem("notifications", JSON.stringify(updatedNotifs));
                    }
                });

            },
            onStompError: (frame) => {
                setOpen(true);
                setSeverity("error");
                setMessage("Eroare la conectarea la websocket.");

                console.error('Broker error:', frame.headers['message']);
                console.error('Details:', frame.body);
            }
        });

        client2.activate();

        return () => {
            client2.deactivate(); // Cleanup la dezactivare componentă
        };
    }, [loggedInUserId, notifications]);

    return (
        <div className="notificationsPage" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament", "Favorite", "Notificări", "Obiective din apropiere"].map((label) => {
                        const routeMap = {
                            "Obiective Turistice": "/tourist",
                            "Clasament": "/tourist/leaderboard",
                            "Favorite": "/tourist/wishlist",
                            "Notificări": "/tourist/notifications",
                            "Obiective din apropiere": "/tourist/nearbyAttractions"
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
                <Typography sx={TitleTypoSx}>
                    Notificări
                </Typography>
                <Box sx={DownBoxSx}>
                    {notifications.length === 0 ? (
                        <Typography variant="body1">Nu ai notificări.</Typography>
                    ) : (
                        notifications.map((notif, index) => (
                            <Card
                                key={index}
                                sx={{
                                    height: "80px",
                                    width: "100%",
                                    maxWidth: 600,
                                    marginBottom: "10px",
                                    backgroundColor: "#F6F1DE",
                                    border: "1px solid #8AB2A6",
                                    borderRadius: "10px",
                                    boxShadow: "0px 2px 5px rgba(62,63,91,0.3)"
                                }}
                            >
                                <CardContent>
                                    <Typography variant="body1" sx={{ color: "#3E3F5B" }}>
                                        Obiectivul turistic <strong>{notif.objectiveName}</strong> are o reducere de <strong>{notif.discount}%</strong>,
                                        valabilă în perioada <strong>{notif.startDate}</strong> - <strong>{notif.endDate}</strong>.
                                    </Typography>
                                </CardContent>
                            </Card>
                        ))
                    )}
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

export default NotificationsPage;