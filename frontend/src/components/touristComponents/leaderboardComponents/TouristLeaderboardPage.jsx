import React, {useCallback, useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    CenterBoxSx,
    DivStyle,
    DownBoxSx,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx,
    SignInButtonSx,
    TableCellBodySx,
    TableCellBodyTypoSx,
    TableCellHeadTypoSx,
    TableContainerSx,
    TableHeadSx,
    TableRowSx,
    TitleTypoSx,
} from "./TouristLeaderboardPage.styles";
import {
    Avatar,
    Box,
    Button, Paper, Rating, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Typography
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import { Client } from '@stomp/stompjs';
import Medal1 from "../../../commons/images/medal1.png";
import Medal2 from "../../../commons/images/medal2.png";
import Medal3 from "../../../commons/images/medal3.png";

const TouristLeaderboardPage = () => {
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
        }
    }, [userIdFromUrl, loggedInUserId, handleNavLogOut]);

    const [leaderboard, setLeaderboard] = useState([]);

    useEffect(() => {
        const client = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('Connected to STOMP server');

                client.subscribe('/topic/leaderboard', (message) => {
                    if (message.body) {
                        console.log('Received:', JSON.parse(message.body));
                        setLeaderboard(JSON.parse(message.body));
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

        client.activate();

        return () => {
            client.deactivate(); // Cleanup la dezactivare componentă
        };
    }, []);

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

                        // Preluăm notificările existente din localStorage (sau listă goală)
                        const existingNotifs = JSON.parse(localStorage.getItem("notifications")) || [];

                        // Adăugăm noua notificare
                        const updatedNotifs = [...existingNotifs, newNotif];

                        // Salvăm notificările actualizate și setăm indicatorul de notificare nouă
                        localStorage.setItem("notifications", JSON.stringify(updatedNotifs));
                        localStorage.setItem("newNotification", "true");
                        setHasNewNotification(localStorage.getItem("newNotification") === "true");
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
    }, [loggedInUserId]);

    const [hasNewNotification, setHasNewNotification] = useState(localStorage.getItem("newNotification") === "true");

    return (
        <div className="touristLeaderboardPage" style={DivStyle}>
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

                        const isNotification = label === "Notificări";
                        const showDot = isNotification && hasNewNotification;

                        return (
                            <Button
                                key={label}
                                sx={{
                                    ...NavButtonSx,
                                    ...(isActive && { background: "#3E3F5B" }),
                                    position: "relative"
                                }}
                                onClick={() => handleNavClick(label)}
                            >
                                {label}
                                {showDot && (
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: 0,
                                            right: 0,
                                            width: 10,
                                            height: 10,
                                            backgroundColor: "red",
                                            borderRadius: "50%"
                                        }}
                                    />
                                )}
                            </Button>
                        );
                    })}
                </Box>
                {/* Right: Sign In */}
                <Button sx={SignInButtonSx} onClick={handleNavLogOut}>Deconectează-te</Button>
            </Box>
            <Box sx={CenterBoxSx}>
                <Typography sx={TitleTypoSx}>
                    🏆 Clasament obiective turistice
                </Typography>
                <Box sx={DownBoxSx}>
                    <TableContainer component={Paper} sx={TableContainerSx}>
                        <Table>
                            <TableHead sx={TableHeadSx}>
                                <TableRow>
                                    <TableCell sx={TableCellHeadTypoSx}>Loc</TableCell>
                                    <TableCell sx={TableCellHeadTypoSx}>Nume Obiectiv</TableCell>
                                    <TableCell sx={TableCellHeadTypoSx}>Rating</TableCell>
                                    <TableCell sx={TableCellHeadTypoSx}>Număr Review-uri</TableCell>
                                    <TableCell sx={TableCellHeadTypoSx}>Scor</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {leaderboard.map((item, index) => (
                                    <TableRow key={item.objectiveId} sx={TableRowSx}>
                                        <TableCell align="center">
                                            {index === 0 ? (
                                                <Avatar src={Medal1} alt="Locul 1" sx={TableCellBodySx} />
                                            ) : index === 1 ? (
                                                <Avatar src={Medal2} alt="Locul 2" sx={TableCellBodySx} />
                                            ) : index === 2 ? (
                                                <Avatar src={Medal3} alt="Locul 3" sx={TableCellBodySx} />
                                            ) : (
                                                <Typography sx={TableCellBodyTypoSx}>{index + 1}</Typography>
                                            )}
                                        </TableCell>
                                        <TableCell sx={TableCellBodyTypoSx}>{item.objectiveName}</TableCell>
                                        <TableCell align="center">
                                            <Rating
                                                name={`rating-${item.id}`}
                                                value={item.rating}
                                                precision={0.5}
                                                readOnly
                                                size="small"
                                                sx={{ mt: 1 }}
                                            />
                                        </TableCell>
                                        <TableCell sx={TableCellBodyTypoSx}>{item.reviewCount}</TableCell>
                                        <TableCell sx={TableCellBodyTypoSx}>{item.score.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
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

export default TouristLeaderboardPage;