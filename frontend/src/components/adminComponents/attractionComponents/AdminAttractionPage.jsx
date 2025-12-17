import React, {useCallback, useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    AddBoxSx,
    ButtonSx, CardContentBoxSx, CardSx,
    CenterBoxSx, ChipSx,
    DivStyle, DownBoxSx, FilterTypoSx,
    LeftBoxSx,
    LogoTextSx, MenuItemSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx, NoAttractionTypoSx, OutlinedInputSx, RightBoxSx, SearchBoxSx, SearchInputSx,
    SignInButtonSx,
    TitleTypoSx, truncatedDescriptionSx, truncatedNameSx, TypoSx
} from "./AdminAttractionPage.styles";
import {
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    CardMedia, Chip,
    createTheme,
    Dialog, DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    FormControl,
    IconButton,
    InputBase,
    InputLabel,
    MenuItem,
    OutlinedInput,
    Rating,
    Select,
    styled,
    ThemeProvider,
    Tooltip,
    Typography,
    useTheme
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import AddLocationAltOutlinedIcon from '@mui/icons-material/AddLocationAltOutlined';
import EditLocationAltOutlinedIcon from '@mui/icons-material/EditLocationAltOutlined';
import WrongLocationOutlinedIcon from '@mui/icons-material/WrongLocationOutlined';
import axios from "axios";
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 250,
        },
    },
};

function getStyles(c, category, theme) {
    return {
        fontWeight: category.includes(c)
            ? theme.typography.fontWeightMedium
            : theme.typography.fontWeightRegular,
    };
}

const iconTheme = createTheme({
    components: {
        MuiTouchRipple: {
            styleOverrides: {
                root: {
                    color: '#ACD3A8',
                },
            },
        },
    },
});
const CustomIconButton = styled(IconButton)(({ theme }) => ({
    color: '#3E3F5B',
    transition: 'background-color 0.3s ease',
    '&:hover': {
        backgroundColor: '#8AB2A6',
    }
}));

const AdminAttractionPage = () => {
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
            navigate(`${targetRoute}?id=${loggedInUserId}`, { state: location.state });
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

    useEffect(() => {
        axios.get(`http://localhost:8080/objective/getObjectives`, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setAttraction(response.data);
            setFilteredAttractions(response.data);
        }).catch(() => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la obținerea obiectivelor turistice.");

            setAttraction([]);
            setFilteredAttractions([]);
        });
        axios.get(`http://localhost:8080/objective/getCategories`, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setCategories(response.data);
        }).catch(() => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la obținerea categoriilor.");

            setCategories([]);
        });
    }, []);

    const [nameSearchValue, setNameSearchValue] = useState("");
    const [locationSearchValue, setLocationSearchValue] = useState("");

    const [attractions, setAttraction] = useState([]);
    const [filteredAttractions, setFilteredAttractions] = useState([]);
    const [categories, setCategories] = useState([]);
    const theme = useTheme();

    const [category, setCategory] = useState("");

    const handleFilter = async () => {
        const filterOptions = {
            name: nameSearchValue,
            category: category,
            location: locationSearchValue
        }

        await axios.post(`http://localhost:8080/objective/filterObjectives`, filterOptions, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setFilteredAttractions(response.data);
        }).catch(() => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la filtrarea obiectivelor turistice.");

            setFilteredAttractions(attractions);
        });
    };

    const handleResetFilter = () => {
        setNameSearchValue("");
        setCategory("");
        setLocationSearchValue("");
        setFilteredAttractions(attractions);
    };

    const handleCreateAttraction = () => {
        navigate(`/admin/createAttraction?id=${loggedInUserId}`, { state: location.state });
    };

    const handleUpdateAttraction = (attraction) => {
        const stateData = {
            person: location.state,
            attraction: attraction
        }
        navigate(`/admin/updateAttraction?id=${loggedInUserId}`, { state: stateData });
    };

    const handleViewDetails = (attraction) => {
        const stateData = {
            person: location.state,
            attraction: attraction
        }
        navigate(`/admin/viewDetailsAttraction?id=${loggedInUserId}`, { state: stateData });
    };

    const [openDialog, setOpenDialog] = useState(false);
    const [selectedAttraction, setSelectedAttraction] = useState(null);
    const handleDeleteAttraction = (attraction) => {
        setSelectedAttraction(attraction);
        setOpenDialog(true);
    };
    const handleConfirmDelete = async () => {
        if (!selectedAttraction) return;

        await axios.delete(`http://localhost:8080/objective/delete-objective/${selectedAttraction.id}`, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setOpen(true);
            setSeverity("success");
            setMessage(response.data);

            setTimeout(() => {
                axios.get(`http://localhost:8080/objective/getObjectives`, {
                    headers: {
                        "content-type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }).then((response) => {
                    setAttraction(response.data);
                    setFilteredAttractions(response.data);
                    setNameSearchValue("");
                    setCategory("");
                    setLocationSearchValue("");
                }).catch(() => {
                    setOpen(true);
                    setSeverity("error");
                    setMessage("Eroare la obținerea obiectivelor turistice.");

                    setAttraction([]);
                    setFilteredAttractions([]);
                    setNameSearchValue("");
                    setCategory("");
                    setLocationSearchValue("");
                });
                axios.get(`http://localhost:8080/objective/getCategories`, {
                    headers: {
                        "content-type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }).then((response) => {
                    setCategories(response.data);
                }).catch(() => {
                    setOpen(true);
                    setSeverity("error");
                    setMessage("Eroare la obținerea categoriilor.");

                    setCategories([]);
                });
            }, 1000);
        }).catch((error) => {
            setOpen(true);
            setSeverity("error");
            setMessage(error.response.data);
        });

        setOpenDialog(false);
    };

    const handleAddOffer = (attraction) => {
        const stateData = {
            person: location.state,
            attraction: attraction
        }
        navigate(`/admin/addOffer?id=${loggedInUserId}`, { state: stateData });
    };
    const handleEditOffer = (attraction) => {
        const stateData = {
            person: location.state,
            attraction: attraction
        }
        navigate(`/admin/editOffer?id=${loggedInUserId}`, { state: stateData });
    };
    const [openOfferDialog, setOpenOfferDialog] = useState(false);
    const handleRemoveOffer = (attraction) => {
        setSelectedAttraction(attraction);
        setOpenOfferDialog(true);
    };
    const handleConfirmRemoveOffer = async () => {
        if (!selectedAttraction) return;

        await axios.delete(`http://localhost:8080/offer/removeOffer/${selectedAttraction.id}`, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setOpen(true);
            setSeverity("success");
            setMessage(response.data);

            setTimeout(() => {
                setAttraction(prev =>
                    prev.map(attr => attr.id === selectedAttraction.id ? { ...attr, hasOffer: false } : attr)
                );
                setFilteredAttractions(prev =>
                    prev.map(attr => attr.id === selectedAttraction.id ? { ...attr, hasOffer: false } : attr)
                );
            }, 500);
        }).catch((error) => {
            setOpen(true);
            setSeverity("error");
            setMessage(error.response.data);
        });

        setOpenOfferDialog(false);
    };

    return (
        <div className="adminAttractionPage" style={DivStyle}>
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
                <Typography sx={TitleTypoSx}>
                    Obiective turistice
                </Typography>
                <ThemeProvider theme={iconTheme}>
                    <Box sx={AddBoxSx}>
                        <Tooltip title="Adaugă un obiectiv turistic">
                            <CustomIconButton onClick={handleCreateAttraction} >
                                <AddLocationAltOutlinedIcon />
                            </CustomIconButton>
                        </Tooltip>
                    </Box>
                </ThemeProvider>
                <Box sx={DownBoxSx}>
                    <Box sx={LeftBoxSx}>
                        <Typography sx={FilterTypoSx}>
                            Filtrează după:
                        </Typography>
                        <Typography sx={TypoSx}>
                            Nume:
                        </Typography>
                        <Box sx={SearchBoxSx}>
                            <InputBase
                                placeholder="Căutare după nume"
                                value={nameSearchValue}
                                onChange={(e) => setNameSearchValue(e.target.value)}
                                sx={SearchInputSx}
                            />
                        </Box>
                        <Typography sx={{...TypoSx, mt: "10px", mb: "5px" }}>
                            Categorie:
                        </Typography>
                        <FormControl sx={{ width: "100%", borderRadius: "10px" }}>
                            <InputLabel
                                id="demo-multiple-category-label"
                                sx={{
                                    color: category.length === 0 ? "#3E3F5B" : "#3E3F5B",
                                    "&.Mui-focused": {
                                        color: "#3E3F5B"
                                    }
                                }}
                            >
                                Alege o categorie
                            </InputLabel>
                            <Select
                                labelId="demo-multiple-category-label"
                                id="demo-multiple-category"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                input={
                                    <OutlinedInput
                                        label="Categorie"
                                        sx={{
                                            ...OutlinedInputSx,
                                            color: category.length === 0 ? "#3E3F5B" : "#3E3F5B"
                                        }}
                                    />
                                }
                                MenuProps={MenuProps}
                                variant="outlined"
                            >
                                {categories.map((c) => (
                                    <MenuItem
                                        key={c}
                                        value={c}
                                        style={getStyles(c, category, theme)}
                                        sx={MenuItemSx}
                                    >
                                        {c}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <Typography sx={{...TypoSx, mt: "10px" }}>
                            Locație:
                        </Typography>
                        <Box sx={SearchBoxSx}>
                            <InputBase
                                placeholder="Căutare după locație"
                                value={locationSearchValue}
                                onChange={(e) => setLocationSearchValue(e.target.value)}
                                sx={SearchInputSx}
                            />
                        </Box>
                        <Button sx={{...ButtonSx, mt: "20px"}} onClick={handleFilter}>Filtrează</Button>
                        <Button sx={{...ButtonSx, mt: "20px"}} onClick={handleResetFilter}>Resetează filtrele</Button>
                    </Box>
                    <Box sx={RightBoxSx}>
                        {filteredAttractions.length === 0 ? (
                            <Typography sx={NoAttractionTypoSx}>
                                Nu există atracții turistice.
                            </Typography>
                        ) : (
                            filteredAttractions.map((attraction) => (
                                <Card key={attraction.id} sx={CardSx}>
                                    {attraction.hasOffer && (
                                        <Chip label="Are ofertă" color="error" size="small" sx={ChipSx} />
                                    )}
                                    <CardMedia
                                        component="img"
                                        height="140"
                                        image={`data:image/jpeg;base64,${attraction.photo}`}
                                        alt={attraction.name}
                                    />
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
                                            <Tooltip title="Editează obiectivul">
                                                <CustomIconButton size="small" onClick={() => handleUpdateAttraction(attraction)}>
                                                    <EditLocationAltOutlinedIcon fontSize="small" />
                                                </CustomIconButton>
                                            </Tooltip>
                                            <Tooltip title="Șterge obiectivul">
                                                <CustomIconButton size="small" onClick={() => handleDeleteAttraction(attraction)}>
                                                    <WrongLocationOutlinedIcon fontSize="small" />
                                                </CustomIconButton>
                                            </Tooltip>
                                        </Box>
                                        <Box>
                                            <Tooltip title="Crează o ofertă">
                                                <CustomIconButton size="small" onClick={() => handleAddOffer(attraction)} disabled={attraction.hasOffer}>
                                                    <LocalOfferOutlinedIcon fontSize="small" />
                                                </CustomIconButton>
                                            </Tooltip>
                                            <Tooltip title="Editează oferta">
                                                <CustomIconButton size="small" onClick={() => handleEditOffer(attraction)} disabled={!attraction.hasOffer}>
                                                    <EditOutlinedIcon fontSize="small" />
                                                </CustomIconButton>
                                            </Tooltip>
                                            <Tooltip title="Sterge oferta">
                                                <CustomIconButton size="small" onClick={() => handleRemoveOffer(attraction)} disabled={!attraction.hasOffer}>
                                                    <DeleteOutlinedIcon fontSize="small" />
                                                </CustomIconButton>
                                            </Tooltip>
                                        </Box>
                                    </CardActions>
                                </Card>
                            ))
                        )}
                    </Box>
                </Box>
            </Box>
            <Dialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                PaperProps={{ sx: { backgroundColor: "#3E3F5B", borderRadius: "12px" } }}
            >
                <DialogTitle id="alert-dialog-title" color="#FFFFFF">
                    {selectedAttraction ? `Sigur doriți să ștergeți obiectivul turistic: ${selectedAttraction.name}?` : ''}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description" color="#FFFFFF">
                        Această acțiune este ireversibilă. Confirmați ștergerea obiectivului.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)} sx={ButtonSx}>Anulează</Button>
                    <Button onClick={handleConfirmDelete} autoFocus sx={ButtonSx}>Confirmă</Button>
                </DialogActions>
            </Dialog>
            <Dialog
                open={openOfferDialog}
                onClose={() => setOpenOfferDialog(false)}
                aria-labelledby="offer-dialog-title"
                aria-describedby="offer-dialog-description"
                PaperProps={{ sx: { backgroundColor: "#3E3F5B", borderRadius: "12px" } }}
            >
                <DialogTitle id="offer-dialog-title" color="#FFFFFF">
                    {selectedAttraction ? `Sigur doriți să ștergeți oferta pentru: ${selectedAttraction.name}?` : ''}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="offer-dialog-description" color="#FFFFFF">
                        Această acțiune este ireversibilă. Confirmați ștergerea ofertei.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenOfferDialog(false)} sx={ButtonSx}>Anulează</Button>
                    <Button onClick={handleConfirmRemoveOffer} autoFocus sx={ButtonSx}>Confirmă</Button>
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

export default AdminAttractionPage;