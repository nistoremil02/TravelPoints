import React, {useCallback, useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    CardContentBoxSx,
    CenterBoxSx,
    DivStyle, DownBoxSx,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx, NoAttractionTypoSx,
    SignInButtonSx, FavoriteBoxSx,
    TitleTypoSx, truncatedDescriptionSx, truncatedNameSx, ButtonSx, ChipSx
} from "./WishlistPage.styles";
import {
    Box,
    Button, Card, CardActions, CardContent, CardMedia, IconButton,
    Rating, styled,
    Typography, Tooltip, DialogTitle, DialogContent, DialogContentText, DialogActions, Dialog, Chip
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { Client } from '@stomp/stompjs';

const CustomIconButton = styled(IconButton)(({ theme }) => ({
    color: '#3E3F5B',
    transition: 'background-color 0.3s ease',
    '&:hover': {
        backgroundColor: '#8AB2A6',
    }
}));

const WishlistPage = () => {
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

    useEffect(() => {
        axios.get(`http://localhost:8080/objective/getObjectivesForUser/${location.state.id}`, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setFilteredAttractions(response.data);
        }).catch(() => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la obținerea obiectivelor turistice.");

            setFilteredAttractions([]);
        });
    }, [location.state]);

    const [filteredAttractions, setFilteredAttractions] = useState([]);

    const handleViewDetails = (attraction) => {
        const stateData = {
            person: location.state,
            attraction: attraction
        }
        navigate(`/tourist/wishlist/viewDetailsAttraction?id=${loggedInUserId}`, { state: stateData });
    };

    const [openDialog, setOpenDialog] = useState(false);
    const [selectedAttraction, setSelectedAttraction] = useState(null);
    const handleRemoveAttraction = (attraction) => {
        setSelectedAttraction(attraction);
        setOpenDialog(true);
    };
    const handleConfirmRemove = async () => {
        if (!selectedAttraction) return;

        const data = {
            id_user: location.state.id,
            id_objective: selectedAttraction.id
        }

        await axios.post(`http://localhost:8080/wishlist/removeFromWishlist`, data, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setOpen(true);
            setSeverity("success");
            setMessage(response.data);

            setTimeout(() => {
                axios.get(`http://localhost:8080/objective/getObjectivesForUser/${location.state.id}`, {
                    headers: {
                        "content-type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }).then((response) => {
                    setFilteredAttractions(response.data);
                }).catch(() => {
                    setOpen(true);
                    setSeverity("error");
                    setMessage("Eroare la obținerea obiectivelor turistice.");

                    setFilteredAttractions([]);
                });
            }, 1000);
        }).catch((error) => {
            setOpen(true);
            setSeverity("error");
            setMessage(error.response.data);
        });

        setOpenDialog(false);
    };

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
        <div className="wishlistPage" style={DivStyle}>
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
                    Obiective turistice favorite
                </Typography>
                <Box sx={DownBoxSx}>
                    {filteredAttractions.length === 0 ? (
                        <Typography sx={NoAttractionTypoSx}>
                            Nu există atracții turistice.
                        </Typography>
                    ) : (
                        filteredAttractions.map((attraction) => (
                            <Card key={attraction.id} sx={{position: 'relative', height: 345, width: 345, background: "#ACD3A8" }}>
                                {attraction.hasOffer && (
                                    <Chip label="Are ofertă" color="error" size="small" sx={ChipSx} />
                                )}
                                <CardMedia
                                    component="img"
                                    height="140"
                                    image={`data:image/jpeg;base64,${attraction.photo}`}
                                    alt={attraction.name}
                                />
                                <Box sx={{ ...FavoriteBoxSx, background: attraction.favorite ? '#f44336' : '#e0e0e0'}}>
                                    <FavoriteIcon sx={{ color: '#FFFFFF' }} />
                                </Box>
                                <CardContent>
                                    <Typography gutterBottom variant="h5" component="div" sx={truncatedNameSx}>
                                        {attraction.name}
                                    </Typography>
                                    <Typography variant="body2" sx={truncatedDescriptionSx}>
                                        {attraction.description}
                                    </Typography>
                                    <Rating
                                        name={`rating-${attraction.id}`}
                                        value={attraction.rating}
                                        precision={0.5}
                                        readOnly
                                        size="small"
                                        sx={{ mt: 1 }}
                                    />
                                </CardContent>
                                <CardActions sx={CardContentBoxSx}>
                                    <Button
                                        size="small"
                                        onClick={() => handleViewDetails(attraction)}
                                        sx={SignInButtonSx}
                                    >
                                        Vezi detalii
                                    </Button>
                                    <Box>
                                        <Tooltip title="Scoate obiectivul de la favorite">
                                            <CustomIconButton size="small" onClick={() => handleRemoveAttraction(attraction)}>
                                                <HighlightOffOutlinedIcon fontSize="small"/>
                                            </CustomIconButton>
                                        </Tooltip>
                                    </Box>
                                </CardActions>
                            </Card>
                        ))
                    )}
                </Box>
            </Box>
            <Dialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                PaperProps={{
                    sx: {
                        backgroundColor: "#3E3F5B",
                        borderRadius: "12px"
                    }
                }}
            >
                <DialogTitle id="alert-dialog-title" color="#FFFFFF">
                    {selectedAttraction ? `Sigur doriți să scoateți obiectivul turistic de la favorite: ${selectedAttraction.name}?` : ''}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description" color="#FFFFFF">
                        Această acțiune este ireversibilă. Confirmați scoaterea obiectivului de la favorite.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setOpenDialog(false)}
                        sx={ButtonSx}
                    >
                        Anulează
                    </Button>
                    <Button
                        onClick={handleConfirmRemove}
                        autoFocus
                        sx={ButtonSx}
                    >
                        Confirmă
                    </Button>
                </DialogActions>
            </Dialog>
            <CustomizedSnackbars
                open={open}
                severity={severity}
                message={message}
                onClose={handleCloseSnackbar}
            />
        </div>
    );
}

export default WishlistPage;