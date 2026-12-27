/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/autoparts.json`.
 */
export type Autoparts = {
  "address": "6MHDYVpxq4ofHDtNDy77vtEnePiDfx2Qw9snT5MxAHwH",
  "metadata": {
    "name": "autoparts",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "acceptOffer",
      "docs": [
        "Accepts a trade offer: atomic swap of two parts with category rules (C1–C5)."
      ],
      "discriminator": [
        227,
        82,
        234,
        131,
        1,
        18,
        48,
        2
      ],
      "accounts": [
        {
          "name": "taker",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "maker",
          "writable": true
        },
        {
          "name": "makerProfile",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  117,
                  115,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "offer.maker",
                "account": "tradeOffer"
              }
            ]
          }
        },
        {
          "name": "takerProfile",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  117,
                  115,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "taker"
              }
            ]
          }
        },
        {
          "name": "makerPart",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "makerPart.id",
                "account": "part"
              }
            ]
          }
        },
        {
          "name": "takerPart",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "takerPart.id",
                "account": "part"
              }
            ]
          }
        },
        {
          "name": "offer",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  111,
                  102,
                  102,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "offer.maker",
                "account": "tradeOffer"
              },
              {
                "kind": "account",
                "path": "makerPart"
              }
            ]
          }
        }
      ],
      "args": []
    },
    {
      "name": "cancelOffer",
      "docs": [
        "Cancels an existing trade offer (maker only). Rent is returned."
      ],
      "discriminator": [
        92,
        203,
        223,
        40,
        92,
        89,
        53,
        119
      ],
      "accounts": [
        {
          "name": "maker",
          "writable": true,
          "signer": true
        },
        {
          "name": "offer",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  111,
                  102,
                  102,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "offer.maker",
                "account": "tradeOffer"
              },
              {
                "kind": "account",
                "path": "offer.makerPart",
                "account": "tradeOffer"
              }
            ]
          }
        }
      ],
      "args": []
    },
    {
      "name": "createOffer",
      "docs": [
        "Creates a trade offer: the maker proposes one of their parts for another user's part."
      ],
      "discriminator": [
        237,
        233,
        192,
        168,
        248,
        7,
        249,
        241
      ],
      "accounts": [
        {
          "name": "maker",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "makerProfile",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  117,
                  115,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "maker"
              }
            ]
          }
        },
        {
          "name": "makerPart",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "makerPart.id",
                "account": "part"
              }
            ]
          }
        },
        {
          "name": "owner",
          "relations": [
            "makerPart"
          ]
        },
        {
          "name": "takerPart",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "takerPart.id",
                "account": "part"
              }
            ]
          }
        },
        {
          "name": "offer",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  111,
                  102,
                  102,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "maker"
              },
              {
                "kind": "account",
                "path": "makerPart"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "initialize",
      "docs": [
        "Creates the global `Config` (admin = signer)."
      ],
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "program",
          "docs": [
            "This program itself: `Program<Autoparts>` checks its address."
          ],
          "address": "6MHDYVpxq4ofHDtNDy77vtEnePiDfx2Qw9snT5MxAHwH"
        },
        {
          "name": "programData",
          "pda": {
            "seeds": [
              {
                "kind": "account",
                "path": "program"
              }
            ],
            "program": {
              "kind": "const",
              "value": [
                2,
                168,
                246,
                145,
                78,
                136,
                161,
                176,
                226,
                16,
                21,
                62,
                247,
                99,
                174,
                43,
                0,
                194,
                185,
                61,
                22,
                193,
                36,
                210,
                192,
                83,
                122,
                16,
                4,
                128,
                0,
                0
              ]
            }
          }
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "maxParts",
          "type": "u8"
        },
        {
          "name": "cooldownSecs",
          "type": "i64"
        },
        {
          "name": "lockSecs",
          "type": "i64"
        }
      ]
    },
    {
      "name": "mintPart",
      "docs": [
        "Creates a part owned by the signer (4 parts max per user)."
      ],
      "discriminator": [
        178,
        128,
        19,
        118,
        86,
        150,
        150,
        117
      ],
      "accounts": [
        {
          "name": "owner",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "userProfile",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  117,
                  115,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "owner"
              }
            ]
          }
        },
        {
          "name": "part",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "config.partCount",
                "account": "config"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "partType",
          "type": {
            "defined": {
              "name": "partType"
            }
          }
        },
        {
          "name": "value",
          "type": "u64"
        },
        {
          "name": "ipfsCid",
          "type": "string"
        }
      ]
    },
    {
      "name": "registerUser",
      "docs": [
        "Creates the `UserProfile` of the signer."
      ],
      "discriminator": [
        2,
        241,
        150,
        223,
        99,
        214,
        116,
        97
      ],
      "accounts": [
        {
          "name": "owner",
          "writable": true,
          "signer": true
        },
        {
          "name": "userProfile",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  117,
                  115,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "owner"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "transferPart",
      "docs": [
        "Transfers a part to another registered user (recipient limited to 4 parts)."
      ],
      "discriminator": [
        75,
        185,
        142,
        69,
        67,
        96,
        128,
        23
      ],
      "accounts": [
        {
          "name": "owner",
          "signer": true,
          "relations": [
            "part"
          ]
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "part",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "part.id",
                "account": "part"
              }
            ]
          }
        },
        {
          "name": "fromProfile",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  117,
                  115,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "owner"
              }
            ]
          }
        },
        {
          "name": "toProfile",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  117,
                  115,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "toProfile.owner",
                "account": "userProfile"
              }
            ]
          }
        }
      ],
      "args": []
    },
    {
      "name": "updateConfig",
      "docs": [
        "Changes the parameters stored in `Config` (admin only)."
      ],
      "discriminator": [
        29,
        158,
        252,
        191,
        10,
        83,
        219,
        99
      ],
      "accounts": [
        {
          "name": "admin",
          "signer": true,
          "relations": [
            "config"
          ]
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        }
      ],
      "args": [
        {
          "name": "maxParts",
          "type": "u8"
        },
        {
          "name": "cooldownSecs",
          "type": "i64"
        },
        {
          "name": "lockSecs",
          "type": "i64"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "config",
      "discriminator": [
        155,
        12,
        170,
        224,
        30,
        250,
        204,
        130
      ]
    },
    {
      "name": "part",
      "discriminator": [
        229,
        51,
        112,
        205,
        86,
        48,
        24,
        222
      ]
    },
    {
      "name": "tradeOffer",
      "discriminator": [
        240,
        30,
        82,
        234,
        214,
        166,
        118,
        200
      ]
    },
    {
      "name": "userProfile",
      "discriminator": [
        32,
        37,
        119,
        205,
        179,
        180,
        13,
        194
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "invalidConfig",
      "msg": "Invalid configuration: max_parts must be greater than 0 and durations must not be negative"
    },
    {
      "code": 6001,
      "name": "unauthorized",
      "msg": "Only the admin can perform this action"
    },
    {
      "code": 6002,
      "name": "maxPartsReached",
      "msg": "This user already owns the maximum number of parts"
    },
    {
      "code": 6003,
      "name": "invalidName",
      "msg": "Part name must be between 1 and 32 bytes and not blank"
    },
    {
      "code": 6004,
      "name": "invalidCid",
      "msg": "IPFS CID must be 1 to 64 alphanumeric characters"
    },
    {
      "code": 6005,
      "name": "invalidValue",
      "msg": "Part value must be greater than zero"
    },
    {
      "code": 6006,
      "name": "notPartOwner",
      "msg": "Only the current owner can transfer this part"
    },
    {
      "code": 6007,
      "name": "transferToSelf",
      "msg": "A part cannot be transferred to its current owner"
    },
    {
      "code": 6008,
      "name": "notUpgradeAuthority",
      "msg": "Only the program's upgrade authority can initialize the configuration"
    },
    {
      "code": 6009,
      "name": "cooldownActive",
      "msg": "This part is still under cooldown"
    },
    {
      "code": 6010,
      "name": "partLocked",
      "msg": "This part is locked and cannot be traded yet"
    },
    {
      "code": 6011,
      "name": "categoryGapTooLarge",
      "msg": "Exchange between Occasion and Certifiee is forbidden (level gap too large)"
    },
    {
      "code": 6012,
      "name": "insufficientValue",
      "msg": "The lower-level part must have a value >= the higher-level part"
    },
    {
      "code": 6013,
      "name": "notOfferMaker",
      "msg": "Only the maker can cancel this offer"
    },
    {
      "code": 6014,
      "name": "notTakerPartOwner",
      "msg": "The taker does not own the requested part"
    },
    {
      "code": 6015,
      "name": "samePartTrade",
      "msg": "A part cannot be traded with itself"
    },
    {
      "code": 6016,
      "name": "tradeWithSelf",
      "msg": "Both parts belong to the same user"
    },
    {
      "code": 6017,
      "name": "staleOffer",
      "msg": "A part changed owner since this offer was created"
    }
  ],
  "types": [
    {
      "name": "config",
      "docs": [
        "Global parameters of the program. Single PDA, seeds `[\"config\"]`."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "admin",
            "docs": [
              "Account allowed to change the parameters."
            ],
            "type": "pubkey"
          },
          {
            "name": "maxParts",
            "docs": [
              "Maximum number of parts a user may own (4 by default)."
            ],
            "type": "u8"
          },
          {
            "name": "cooldownSecs",
            "docs": [
              "Minimum delay between two actions on a part, in seconds (300 by default)."
            ],
            "type": "i64"
          },
          {
            "name": "lockSecs",
            "docs": [
              "Lock applied after a part is acquired, in seconds (600 by default)."
            ],
            "type": "i64"
          },
          {
            "name": "partCount",
            "docs": [
              "Number of parts minted so far; also the id of the next part."
            ],
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "part",
      "docs": [
        "One car part. PDA, seeds `[\"part\", id (u64, little endian)]`.",
        "",
        "`owner` is the first field so that clients can list the parts of a wallet",
        "with a single `memcmp` filter at offset 8 (right after the discriminator)."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "docs": [
              "Current owner."
            ],
            "type": "pubkey"
          },
          {
            "name": "id",
            "docs": [
              "Sequential id, taken from `Config.part_count` at mint time."
            ],
            "type": "u64"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "partType",
            "type": {
              "defined": {
                "name": "partType"
              }
            }
          },
          {
            "name": "value",
            "docs": [
              "Declared value, in euro cents."
            ],
            "type": "u64"
          },
          {
            "name": "ipfsCid",
            "docs": [
              "CID of the reference document on IPFS (the `hash` field of the metadata JSON)."
            ],
            "type": "string"
          },
          {
            "name": "previousOwners",
            "docs": [
              "Previous owners, oldest first, capped at `MAX_PREVIOUS_OWNERS`."
            ],
            "type": {
              "vec": "pubkey"
            }
          },
          {
            "name": "createdAt",
            "docs": [
              "Mint time, from `Clock::get()`."
            ],
            "type": "i64"
          },
          {
            "name": "lastTransferAt",
            "docs": [
              "Time of the last transfer, 0 if the part never changed hands."
            ],
            "type": "i64"
          },
          {
            "name": "lockedUntil",
            "docs": [
              "Part B: the part cannot be traded before this time (0 = not locked)."
            ],
            "type": "i64"
          },
          {
            "name": "lastActionAt",
            "docs": [
              "Part B: time of the last action on the part, for the cooldown."
            ],
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "partType",
      "docs": [
        "Part category, from the least to the most trusted level."
      ],
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "occasion"
          },
          {
            "name": "reconditionnee"
          },
          {
            "name": "certifiee"
          }
        ]
      }
    },
    {
      "name": "tradeOffer",
      "docs": [
        "A trade offer: the maker proposes `maker_part` in exchange for `taker_part`.",
        "",
        "PDA seeds: `[\"offer\", maker, maker_part]`.",
        "One active offer per (maker, maker_part) pair; the maker must cancel before",
        "creating a new offer for the same part."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "maker",
            "docs": [
              "The user who created the offer."
            ],
            "type": "pubkey"
          },
          {
            "name": "makerPart",
            "docs": [
              "The part the maker is offering."
            ],
            "type": "pubkey"
          },
          {
            "name": "takerPart",
            "docs": [
              "The part the maker wants in return."
            ],
            "type": "pubkey"
          },
          {
            "name": "taker",
            "docs": [
              "The expected owner of the taker part (so the offer targets a specific counterparty)."
            ],
            "type": "pubkey"
          },
          {
            "name": "createdAt",
            "docs": [
              "Creation time, from `Clock::get()`."
            ],
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "userProfile",
      "docs": [
        "One account per registered user. PDA, seeds `[\"user\", owner]`.",
        "",
        "Keeps the number of parts the user currently owns, so that the 4-part",
        "limit is checked in O(1) instead of scanning every part account."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "docs": [
              "Wallet this profile belongs to."
            ],
            "type": "pubkey"
          },
          {
            "name": "partCount",
            "docs": [
              "Parts currently owned (incremented on mint / reception, decremented on transfer)."
            ],
            "type": "u8"
          },
          {
            "name": "registeredAt",
            "docs": [
              "Registration time, from `Clock::get()`."
            ],
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "constants": [
    {
      "name": "configSeed",
      "docs": [
        "Seed of the single `Config` PDA: `[\"config\"]`."
      ],
      "type": "bytes",
      "value": "[99, 111, 110, 102, 105, 103]"
    },
    {
      "name": "defaultCooldownSecs",
      "docs": [
        "Minimum delay between two actions on a part (5 minutes), used by part B."
      ],
      "type": "i64",
      "value": "300"
    },
    {
      "name": "defaultLockSecs",
      "docs": [
        "Lock applied to a freshly acquired part (10 minutes), used by part B."
      ],
      "type": "i64",
      "value": "600"
    },
    {
      "name": "defaultMaxParts",
      "docs": [
        "Maximum number of parts a user may own at the same time."
      ],
      "type": "u8",
      "value": "4"
    },
    {
      "name": "offerSeed",
      "docs": [
        "Seed of a `TradeOffer` PDA: `[\"offer\", maker, maker_part]`."
      ],
      "type": "bytes",
      "value": "[111, 102, 102, 101, 114]"
    },
    {
      "name": "partSeed",
      "docs": [
        "Seed of a `Part` PDA: `[\"part\", id as u64 little endian]`."
      ],
      "type": "bytes",
      "value": "[112, 97, 114, 116]"
    },
    {
      "name": "userSeed",
      "docs": [
        "Seed of a `UserProfile` PDA: `[\"user\", owner]`."
      ],
      "type": "bytes",
      "value": "[117, 115, 101, 114]"
    }
  ]
};
