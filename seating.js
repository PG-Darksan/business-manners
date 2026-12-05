/* ==========================================================================
   社会人マナー辞典 — 上座・下座 インタラクティブSVG席次シミュレーター
   ========================================================================== */

(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  /* ------------------------------------------------------------------------
     部屋・乗り物の背景SVGレイヤー描画
     ------------------------------------------------------------------------ */
  function buildSceneBackdrop(layoutType) {
    const g = el("g", { class: "seat-backdrop" });

    // 共通の床・部屋フレーム
    if (
      layoutType === "reception" ||
      layoutType === "meeting_standard" ||
      layoutType === "meeting_screen" ||
      layoutType === "restaurant"
    ) {
      // Room floor
      g.appendChild(
        el("rect", {
          x: 42,
          y: 36,
          width: 476,
          height: 328,
          rx: 14,
          fill: "#F7F3EA",
          stroke: "#1C3557",
          "stroke-width": 2.2
        })
      );

      // Door on bottom-right
      const doorX = 432;
      const doorY = 364;
      g.appendChild(
        el("line", {
          x1: doorX,
          y1: doorY,
          x2: doorX + 62,
          y2: doorY,
          stroke: "#F7F3EA",
          "stroke-width": 5
        })
      );
      g.appendChild(
        el("path", {
          d: `M ${doorX} ${doorY} L ${doorX} ${doorY - 48} A 48 48 0 0 1 ${doorX + 48} ${doorY}`,
          fill: "rgba(28, 53, 87, 0.06)",
          stroke: "#5B6B7C",
          "stroke-width": 1.6,
          "stroke-dasharray": "4 3"
        })
      );
      g.appendChild(
        el("line", {
          x1: doorX,
          y1: doorY,
          x2: doorX,
          y2: doorY - 48,
          stroke: "#1C3557",
          "stroke-width": 3,
          "stroke-linecap": "round"
        })
      );
      g.appendChild(
        el("text", { x: doorX + 26, y: doorY + 22, class: "svg-arch-label", "text-anchor": "middle" }, "出入口（ドア）")
      );
    }

    if (layoutType === "reception") {
      // Window hint on left wall
      g.appendChild(
        el("rect", { x: 38, y: 120, width: 8, height: 150, rx: 3, fill: "#BFD3E6", stroke: "#5B7C99", "stroke-width": 1 })
      );
      g.appendChild(
        el("text", { x: 24, y: 196, class: "svg-sub-label", "text-anchor": "middle", transform: "rotate(-90 24 196)" }, "窓・奥側")
      );

      // Long sofa (top / guest side)
      g.appendChild(
        el("rect", {
          x: 145,
          y: 78,
          width: 270,
          height: 68,
          rx: 12,
          fill: "#E8DFD0",
          stroke: "#8C7A60",
          "stroke-width": 1.6
        })
      );
      g.appendChild(
        el("rect", { x: 154, y: 72, width: 252, height: 16, rx: 6, fill: "#D4C6B0", stroke: "#8C7A60", "stroke-width": 1.2 })
      );
      g.appendChild(
        el("text", { x: 280, y: 63, class: "svg-zone-label", "text-anchor": "middle" }, "長いソファ（来客側・奥）")
      );

      // Center table
      g.appendChild(
        el("rect", {
          x: 162,
          y: 174,
          width: 236,
          height: 62,
          rx: 8,
          fill: "#DFC9A8",
          stroke: "#8D6E48",
          "stroke-width": 1.6
        })
      );
      g.appendChild(el("text", { x: 280, y: 210, class: "svg-table-label", "text-anchor": "middle" }, "応接テーブル"));

      // Two 1-seater armchairs (bottom / host side)
      [175, 305].forEach((ax) => {
        g.appendChild(
          el("rect", {
            x: ax,
            y: 262,
            width: 80,
            height: 60,
            rx: 10,
            fill: "#ECE7DD",
            stroke: "#8C7A60",
            "stroke-width": 1.5
          })
        );
        g.appendChild(
          el("rect", { x: ax + 6, y: 314, width: 68, height: 12, rx: 5, fill: "#D8CFC0", stroke: "#8C7A60", "stroke-width": 1.1 })
        );
      });
      g.appendChild(
        el("text", { x: 280, y: 348, class: "svg-sub-label", "text-anchor": "middle" }, "1人掛けソファ（自社側・入口寄り）")
      );
    }

    if (layoutType === "meeting_standard" || layoutType === "meeting_screen") {
      // Conference table
      g.appendChild(
        el("rect", {
          x: 126,
          y: 160,
          width: 308,
          height: 86,
          rx: 10,
          fill: "#E5D5BC",
          stroke: "#8D6E48",
          "stroke-width": 1.8
        })
      );
      g.appendChild(el("text", { x: 280, y: 208, class: "svg-table-label", "text-anchor": "middle" }, "会議テーブル"));

      if (layoutType === "meeting_standard") {
        // Chair backs (6)
        [165, 280, 395].forEach((cx) => {
          g.appendChild(el("rect", { x: cx - 26, y: 80, width: 52, height: 54, rx: 10, fill: "#EAE4D8", stroke: "#8B95A1", "stroke-width": 1.3 }));
          g.appendChild(el("rect", { x: cx - 26, y: 272, width: 52, height: 54, rx: 10, fill: "#EAE4D8", stroke: "#8B95A1", "stroke-width": 1.3 }));
        });
        g.appendChild(el("text", { x: 280, y: 65, class: "svg-zone-label", "text-anchor": "middle" }, "奥側（入口から遠い列・中央が最上位）"));
      } else {
        // Projector screen / Whiteboard on left wall
        g.appendChild(
          el("rect", {
            x: 48,
            y: 124,
            width: 14,
            height: 158,
            rx: 4,
            fill: "#1C3557",
            stroke: "#12243D",
            "stroke-width": 1.2
          })
        );
        g.appendChild(
          el("rect", { x: 64, y: 142, width: 6, height: 122, rx: 2, fill: "#A67C37", opacity: 0.7 })
        );
        g.appendChild(
          el(
            "text",
            { x: 84, y: 204, class: "svg-zone-label", "text-anchor": "middle", transform: "rotate(-90 84 204)" },
            "スクリーン / ホワイトボード"
          )
        );
        // Chair backs (4)
        [225, 365].forEach((cx) => {
          g.appendChild(el("rect", { x: cx - 28, y: 80, width: 56, height: 54, rx: 10, fill: "#EAE4D8", stroke: "#8B95A1", "stroke-width": 1.3 }));
          g.appendChild(el("rect", { x: cx - 28, y: 272, width: 56, height: 54, rx: 10, fill: "#EAE4D8", stroke: "#8B95A1", "stroke-width": 1.3 }));
        });
        g.appendChild(el("text", { x: 295, y: 65, class: "svg-zone-label", "text-anchor": "middle" }, "画面が見やすく入口から遠い奥側が上座"));
      }
    }

    if (layoutType === "washitsu") {
      // Tatami room frame
      g.appendChild(
        el("rect", {
          x: 42,
          y: 34,
          width: 476,
          height: 332,
          rx: 10,
          fill: "#ECE7D1",
          stroke: "#4E5B3C",
          "stroke-width": 2.4
        })
      );
      // Tatami mat borders
      const tatamiLines = [
        [42, 166, 518, 166],
        [42, 266, 518, 266],
        [200, 82, 200, 366],
        [360, 82, 360, 366]
      ];
      tatamiLines.forEach(([x1, y1, x2, y2]) => {
        g.appendChild(el("line", { x1, y1, x2, y2, stroke: "#838F6E", "stroke-width": 1.4, opacity: 0.55 }));
      });

      // Tokonoma (alcove) on top wall
      g.appendChild(
        el("rect", {
          x: 118,
          y: 34,
          width: 254,
          height: 48,
          fill: "#D8C6A5",
          stroke: "#6B5032",
          "stroke-width": 2
        })
      );
      // Hanging scroll & vase hint (positioned away from center label)
      g.appendChild(el("rect", { x: 136, y: 42, width: 38, height: 14, rx: 2, fill: "#FAF8F4", stroke: "#6B5032", "stroke-width": 1 }));
      g.appendChild(el("circle", { cx: 344, cy: 50, r: 7.5, fill: "#9E4239", opacity: 0.85 }));
      g.appendChild(el("text", { x: 245, y: 73, class: "svg-zone-label", "text-anchor": "middle" }, "床の間（掛け軸・生け花）"));

      // Low table (Zataku)
      g.appendChild(
        el("rect", {
          x: 110,
          y: 168,
          width: 280,
          height: 76,
          rx: 6,
          fill: "#7D3F2A",
          stroke: "#4D2316",
          "stroke-width": 2
        })
      );
      g.appendChild(
        el("rect", { x: 118, y: 175, width: 264, height: 62, rx: 4, fill: "none", stroke: "#C9A163", "stroke-width": 1, opacity: 0.5 })
      );
      g.appendChild(el("text", { x: 250, y: 211, class: "svg-table-label-light", "text-anchor": "middle" }, "座卓"));

      // Zabuton cushions
      [
        [138, 122],
        [245, 122],
        [352, 122],
        [192, 288],
        [352, 288]
      ].forEach(([zx, zy]) => {
        g.appendChild(
          el("rect", { x: zx - 26, y: zy - 22, width: 52, height: 44, rx: 6, fill: "#C8BBA2", stroke: "#7C6D54", "stroke-width": 1.3 })
        );
      });

      // Fusuma sliding door bottom-right
      g.appendChild(el("rect", { x: 416, y: 360, width: 82, height: 10, rx: 2, fill: "#F7F3EA", stroke: "#6B5032", "stroke-width": 1.6 }));
      g.appendChild(el("text", { x: 456, y: 388, class: "svg-arch-label", "text-anchor": "middle" }, "襖（出入口）"));
    }

    if (layoutType === "elevator") {
      // Elevator cabin
      g.appendChild(
        el("rect", {
          x: 118,
          y: 54,
          width: 324,
          height: 276,
          rx: 12,
          fill: "#EFECE6",
          stroke: "#1C3557",
          "stroke-width": 3
        })
      );
      // Mirror / handrail on back wall
      g.appendChild(el("line", { x1: 148, y1: 72, x2: 412, y2: 72, stroke: "#99A6B5", "stroke-width": 4, "stroke-linecap": "round" }));
      g.appendChild(el("text", { x: 280, y: 42, class: "svg-zone-label", "text-anchor": "middle" }, "エレベーター奥（壁・鏡側）"));

      // Control panel (bottom right)
      g.appendChild(
        el("rect", {
          x: 396,
          y: 260,
          width: 36,
          height: 58,
          rx: 6,
          fill: "#1C3557",
          stroke: "#12243D",
          "stroke-width": 1.5
        })
      );
      [274, 287, 300].forEach((by) => {
        g.appendChild(el("circle", { cx: 408, cy: by, r: 3.2, fill: "#E5C17B" }));
        g.appendChild(el("circle", { cx: 421, cy: by, r: 3.2, fill: "#FAF8F4" }));
      });
      g.appendChild(el("text", { x: 486, y: 292, class: "svg-arch-label", "text-anchor": "middle" }, "操作盤"));
      g.appendChild(el("text", { x: 486, y: 308, class: "svg-sub-label", "text-anchor": "middle" }, "（開・閉ボタン）"));
      g.appendChild(el("line", { x1: 434, y1: 290, x2: 456, y2: 290, stroke: "#1C3557", "stroke-width": 1.4, "stroke-dasharray": "3 2" }));

      // Sliding doors at bottom
      g.appendChild(el("rect", { x: 186, y: 324, width: 92, height: 11, fill: "#BCC7D4", stroke: "#1C3557", "stroke-width": 1.5 }));
      g.appendChild(el("rect", { x: 282, y: 324, width: 92, height: 11, fill: "#BCC7D4", stroke: "#1C3557", "stroke-width": 1.5 }));
      g.appendChild(el("text", { x: 280, y: 360, class: "svg-arch-label", "text-anchor": "middle" }, "◀ 出入口ドア ▶"));
      g.appendChild(el("text", { x: 280, y: 378, class: "svg-sub-label", "text-anchor": "middle" }, "※操作盤が左にある場合は左右反転"));
    }

    if (layoutType === "taxi" || layoutType === "company_car") {
      // Forward arrow
      g.appendChild(el("text", { x: 280, y: 28, class: "svg-zone-label", "text-anchor": "middle" }, "▲ 進行方向（前方）"));

      // Car body silhouette (top-down)
      g.appendChild(
        el("path", {
          d: "M 178 68 Q 280 38 382 68 L 402 126 L 402 316 Q 402 356 364 364 L 196 364 Q 158 356 158 316 L 158 126 Z",
          fill: "#F3EFE7",
          stroke: "#1C3557",
          "stroke-width": 2.6
        })
      );
      // Side mirrors
      g.appendChild(el("rect", { x: 138, y: 120, width: 20, height: 12, rx: 4, fill: "#D4DCE5", stroke: "#1C3557", "stroke-width": 1.4 }));
      g.appendChild(el("rect", { x: 402, y: 120, width: 20, height: 12, rx: 4, fill: "#D4DCE5", stroke: "#1C3557", "stroke-width": 1.4 }));
      // Windshield
      g.appendChild(
        el("path", {
          d: "M 184 114 Q 280 96 376 114 L 366 134 Q 280 122 194 134 Z",
          fill: "#D8E5F1",
          stroke: "#5A7A99",
          "stroke-width": 1.4
        })
      );
      // Rear window
      g.appendChild(
        el("path", {
          d: "M 192 316 Q 280 326 368 316 L 374 334 Q 280 344 186 334 Z",
          fill: "#D8E5F1",
          stroke: "#5A7A99",
          "stroke-width": 1.3
        })
      );

      // Front seats outlines
      g.appendChild(el("rect", { x: 192, y: 140, width: 68, height: 52, rx: 10, fill: "#E7DFD2", stroke: "#8C7A60", "stroke-width": 1.4 }));
      g.appendChild(el("rect", { x: 300, y: 140, width: 68, height: 52, rx: 10, fill: "#D5DFEA", stroke: "#1C3557", "stroke-width": 1.6 }));

      // Steering wheel (right-hand drive Japan)
      g.appendChild(el("circle", { cx: 334, cy: 138, r: 10, fill: "none", stroke: "#1C3557", "stroke-width": 2.4 }));
      g.appendChild(el("line", { x1: 326, y1: 138, x2: 342, y2: 138, stroke: "#1C3557", "stroke-width": 1.8 }));

      // Driver label
      g.appendChild(
        el(
          "text",
          { x: 334, y: 165, class: "svg-driver-label", "text-anchor": "middle" },
          layoutType === "taxi" ? "運転手" : "上司・先方"
        )
      );
      g.appendChild(
        el(
          "text",
          { x: 334, y: 180, class: "svg-driver-sub", "text-anchor": "middle" },
          layoutType === "taxi" ? "(プロ)" : "(運転)"
        )
      );

      // Rear bench seat
      g.appendChild(el("rect", { x: 186, y: 234, width: 188, height: 64, rx: 12, fill: "#E7DFD2", stroke: "#8C7A60", "stroke-width": 1.5 }));
      g.appendChild(el("line", { x1: 256, y1: 236, x2: 256, y2: 296, stroke: "#B8AA93", "stroke-width": 1, "stroke-dasharray": "3 3" }));
      g.appendChild(el("line", { x1: 304, y1: 236, x2: 304, y2: 296, stroke: "#B8AA93", "stroke-width": 1, "stroke-dasharray": "3 3" }));

      // Boarding side note (left side / sidewalk in Japan)
      g.appendChild(el("text", { x: 86, y: 258, class: "svg-arch-label", "text-anchor": "middle" }, "歩道側"));
      g.appendChild(el("text", { x: 86, y: 274, class: "svg-sub-label", "text-anchor": "middle" }, "（左ドアから乗降）"));
      g.appendChild(el("path", { d: "M 124 264 L 152 264", stroke: "#1C3557", "stroke-width": 1.8, "marker-end": "none" }));
      g.appendChild(el("polygon", { points: "154,264 146,259 146,269", fill: "#1C3557" }));

      // Side badge explaining difference
      const diffTitle = layoutType === "taxi" ? "タクシー：助手席が下座" : "社用車：助手席が最上座！";
      const diffColor = layoutType === "taxi" ? "#1C3557" : "#A83B33";
      g.appendChild(el("rect", { x: 416, y: 146, width: 132, height: 42, rx: 8, fill: "#FFFFFF", stroke: diffColor, "stroke-width": 1.4 }));
      g.appendChild(el("text", { x: 482, y: 171, fill: diffColor, "font-size": "10.5", "font-weight": "700", "text-anchor": "middle" }, diffTitle));
    }

    if (layoutType === "shinkansen_3" || layoutType === "shinkansen_box") {
      // Direction
      g.appendChild(el("text", { x: 280, y: 32, class: "svg-zone-label", "text-anchor": "middle" }, "▲ 進行方向（前方）"));

      // Train cabin frame
      g.appendChild(
        el("rect", {
          x: 78,
          y: 50,
          width: 404,
          height: 300,
          rx: 14,
          fill: "#F5F2EB",
          stroke: "#1C3557",
          "stroke-width": 2.2
        })
      );

      // Window wall (left)
      g.appendChild(el("rect", { x: 74, y: 84, width: 10, height: 232, rx: 4, fill: "#BFD8EC", stroke: "#4B7599", "stroke-width": 1.2 }));
      g.appendChild(
        el("text", { x: 52, y: 202, class: "svg-arch-label", "text-anchor": "middle", transform: "rotate(-90 52 202)" }, "窓側（景色）")
      );

      // Aisle (right)
      g.appendChild(
        el("rect", { x: 438, y: 52, width: 42, height: 296, fill: "#E8E3D8", stroke: "none" })
      );
      g.appendChild(el("line", { x1: 438, y1: 52, x2: 438, y2: 348, stroke: "#A9B3BE", "stroke-width": 1.4, "stroke-dasharray": "5 4" }));
      g.appendChild(
        el("text", { x: 460, y: 202, class: "svg-sub-label", "text-anchor": "middle", transform: "rotate(-90 460 202)" }, "通路")
      );

      if (layoutType === "shinkansen_3") {
        // 3 seats side by side facing up
        [
          { x: 170, code: "A / E（窓際）" },
          { x: 280, code: "B（真ん中）" },
          { x: 390, code: "C / D（通路側）" }
        ].forEach((s) => {
          g.appendChild(
            el("rect", { x: s.x - 44, y: 158, width: 88, height: 96, rx: 12, fill: "#E6DFD2", stroke: "#7C6E58", "stroke-width": 1.5 })
          );
          g.appendChild(
            el("rect", { x: s.x - 38, y: 244, width: 76, height: 14, rx: 6, fill: "#CFC4B0", stroke: "#7C6E58", "stroke-width": 1.2 })
          );
          g.appendChild(el("text", { x: s.x, y: 284, class: "svg-sub-label", "text-anchor": "middle" }, s.code));
        });
        g.appendChild(el("text", { x: 260, y: 124, class: "svg-sub-label", "text-anchor": "middle" }, "※2列シートは「窓際が1番・通路側が2番」"));
      } else {
        // Box seats (4 facing each other)
        // Top row (facing down = reverse direction)
        [195, 365].forEach((sx) => {
          g.appendChild(el("rect", { x: sx - 48, y: 98, width: 96, height: 74, rx: 10, fill: "#E6DFD2", stroke: "#7C6E58", "stroke-width": 1.5 }));
          g.appendChild(el("rect", { x: sx - 42, y: 92, width: 84, height: 12, rx: 5, fill: "#CFC4B0", stroke: "#7C6E58", "stroke-width": 1.1 }));
        });
        // Bottom row (facing up = forward direction)
        [195, 365].forEach((sx) => {
          g.appendChild(el("rect", { x: sx - 48, y: 232, width: 96, height: 74, rx: 10, fill: "#E6DFD2", stroke: "#7C6E58", "stroke-width": 1.5 }));
          g.appendChild(el("rect", { x: sx - 42, y: 300, width: 84, height: 12, rx: 5, fill: "#CFC4B0", stroke: "#7C6E58", "stroke-width": 1.1 }));
        });
        // Small table center hint
        g.appendChild(el("line", { x1: 142, y1: 202, x2: 416, y2: 202, stroke: "#B8AA93", "stroke-width": 1.5, "stroke-dasharray": "4 4" }));
        g.appendChild(el("text", { x: 280, y: 80, class: "svg-sub-label", "text-anchor": "middle" }, "▼ 進行方向と逆向き"));
        g.appendChild(el("text", { x: 280, y: 334, class: "svg-zone-label", "text-anchor": "middle" }, "▲ 進行方向向き（酔いにくく快適）"));
      }
    }

    if (layoutType === "restaurant") {
      // Scenic window on top
      g.appendChild(el("rect", { x: 106, y: 32, width: 348, height: 8, rx: 3, fill: "#BFD8EC", stroke: "#4B7599", "stroke-width": 1.2 }));
      g.appendChild(el("text", { x: 280, y: 24, class: "svg-zone-label", "text-anchor": "middle" }, "窓・景色 / 壁側ソファ（落ち着く奥側）"));

      // Bench sofa top
      g.appendChild(el("rect", { x: 145, y: 76, width: 270, height: 68, rx: 12, fill: "#E6D7C3", stroke: "#8C6F52", "stroke-width": 1.6 }));
      g.appendChild(el("rect", { x: 153, y: 70, width: 254, height: 15, rx: 5, fill: "#D4BEA2", stroke: "#8C6F52", "stroke-width": 1.2 }));

      // Dining table with plate motifs
      g.appendChild(el("rect", { x: 162, y: 170, width: 236, height: 70, rx: 10, fill: "#FFFFFF", stroke: "#9A8B77", "stroke-width": 1.6 }));
      [
        [215, 186],
        [345, 186],
        [215, 224],
        [345, 224]
      ].forEach(([px, py]) => {
        g.appendChild(el("circle", { cx: px, cy: py, r: 10, fill: "#F7F3EA", stroke: "#C2B5A2", "stroke-width": 1.2 }));
      });
      g.appendChild(el("text", { x: 280, y: 209, class: "svg-table-label", "text-anchor": "middle" }, "テーブル"));

      // Chairs bottom
      [182, 312].forEach((cx) => {
        g.appendChild(el("rect", { x: cx, y: 264, width: 66, height: 54, rx: 10, fill: "#EAE4D8", stroke: "#8C7A60", "stroke-width": 1.4 }));
      });
      g.appendChild(el("text", { x: 280, y: 344, class: "svg-sub-label", "text-anchor": "middle" }, "通路・厨房に近い側（注文・会計担当）"));
    }

    return g;
  }

  /* ------------------------------------------------------------------------
     座席ノード（クリック・練習モード対応）
     ------------------------------------------------------------------------ */
  function buildSeatNode(seat, totalSeats, state, onClick) {
    const isTop = seat.rank === 1;
    const isBottom = seat.rank === totalSeats;
    const isSelected = !state.practiceMode && state.selectedRank === seat.rank;
    const isRevealed = !state.practiceMode || state.revealedRanks.includes(seat.rank);
    const isWrongFlash = state.wrongRank === seat.rank;

    const g = el("g", {
      class: `seat-node${isSelected ? " is-selected" : ""}${isWrongFlash ? " is-wrong" : ""}`,
      transform: `translate(${seat.x}, ${seat.y})`,
      role: "button",
      tabindex: "0",
      "aria-label": isRevealed ? `席次 ${seat.rank}番（${seat.label}）：${seat.role}` : `席をクリックして順番を当てる`
    });

    let fill = "#1C3557";
    let stroke = "#FFFFFF";
    let radius = 24;

    if (!isRevealed) {
      fill = "#FFFFFF";
      stroke = "#1C3557";
    } else if (isTop) {
      fill = "#A83B33";
      stroke = "#E3C178";
      radius = 26;
    } else if (isBottom) {
      fill = "#5B6B7C";
      stroke = "#FFFFFF";
    }

    // Outer highlight ring for selected or #1
    if (isSelected) {
      g.appendChild(
        el("circle", {
          cx: 0,
          cy: 0,
          r: radius + 8,
          fill: "none",
          stroke: isTop ? "#A83B33" : "#1C3557",
          "stroke-width": 2.4,
          "stroke-dasharray": "4 3",
          class: "seat-focus-ring"
        })
      );
    } else if (isRevealed && isTop) {
      g.appendChild(
        el("circle", {
          cx: 0,
          cy: 0,
          r: radius + 4,
          fill: "none",
          stroke: "#C79E4F",
          "stroke-width": 1.6,
          opacity: 0.85
        })
      );
    }

    // Main seat badge circle
    g.appendChild(
      el("circle", {
        cx: 0,
        cy: 0,
        r: radius,
        fill: isWrongFlash ? "#D9534F" : fill,
        stroke,
        "stroke-width": isRevealed && isTop ? 2.6 : 2.2,
        class: "seat-circle"
      })
    );

    // Number or "?"
    g.appendChild(
      el(
        "text",
        {
          x: 0,
          y: isRevealed && (isTop || isBottom) ? -1 : 6,
          fill: !isRevealed && !isWrongFlash ? "#1C3557" : "#FFFFFF",
          "font-size": isRevealed ? (isTop ? "17" : "16") : "19",
          "font-weight": "700",
          "text-anchor": "middle",
          class: "seat-rank-text"
        },
        isRevealed ? String(seat.rank) : "?"
      )
    );

    // Sub-tag inside circle for 上座 / 下座
    if (isRevealed && (isTop || isBottom)) {
      g.appendChild(
        el(
          "text",
          {
            x: 0,
            y: 14,
            fill: isTop ? "#FCE8C8" : "#E4EBF2",
            "font-size": "9.2",
            "font-weight": "700",
            "text-anchor": "middle"
          },
          isTop ? "上座" : "下座"
        )
      );
    }

    const handleActivate = () => onClick(seat);
    g.addEventListener("click", handleActivate);
    g.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" || evt.key === " ") {
        evt.preventDefault();
        handleActivate();
      }
    });

    return g;
  }

  /* ------------------------------------------------------------------------
     シミュレーター初期化
     ------------------------------------------------------------------------ */
  function initSeatingSimulator() {
    const data = window.BM_DATA && window.BM_DATA.seatingScenes;
    if (!data || !data.length) return;

    const tabsEl = document.getElementById("seating-tabs");
    const variantsEl = document.getElementById("seating-variants");
    const svgEl = document.getElementById("seating-svg");
    const titleEl = document.getElementById("seating-scene-title");
    const badgeEl = document.getElementById("seating-scene-badge");
    const summaryEl = document.getElementById("seating-rule-summary");
    const tipEl = document.getElementById("seating-key-tip");
    const detailEl = document.getElementById("seating-seat-detail");
    const practiceToggleBtn = document.getElementById("seating-practice-toggle");
    const practiceBannerEl = document.getElementById("seating-practice-banner");

    if (!tabsEl || !svgEl) return;

    const state = {
      sceneIndex: 0,
      variantIndex: 0,
      selectedRank: 1,
      practiceMode: false,
      revealedRanks: [],
      nextTargetRank: 1,
      mistakes: 0,
      wrongRank: null,
      feedbackText: ""
    };

    function currentScene() {
      return data[state.sceneIndex];
    }

    function currentVariant() {
      const sc = currentScene();
      return sc.variants[state.variantIndex] || sc.variants[0];
    }

    function resetPractice() {
      state.revealedRanks = [];
      state.nextTargetRank = 1;
      state.mistakes = 0;
      state.wrongRank = null;
      state.feedbackText = "";
    }

    function renderTabs() {
      tabsEl.innerHTML = "";
      data.forEach((scene, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `scene-tab${idx === state.sceneIndex ? " is-active" : ""}`;
        btn.id = `seating-tab-${scene.id}`;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", idx === state.sceneIndex ? "true" : "false");
        btn.textContent = scene.shortName;
        btn.addEventListener("click", () => {
          state.sceneIndex = idx;
          state.variantIndex = 0;
          state.selectedRank = 1;
          resetPractice();
          renderAll();
        });
        tabsEl.appendChild(btn);
      });
    }

    function renderVariants() {
      const sc = currentScene();
      variantsEl.innerHTML = "";
      if (sc.variants.length <= 1) {
        variantsEl.hidden = true;
        return;
      }
      variantsEl.hidden = false;
      sc.variants.forEach((v, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `variant-pill${idx === state.variantIndex ? " is-active" : ""}`;
        btn.id = `seating-variant-${sc.id}-${v.id}`;
        btn.textContent = v.label;
        btn.addEventListener("click", () => {
          state.variantIndex = idx;
          state.selectedRank = 1;
          resetPractice();
          renderAll();
        });
        variantsEl.appendChild(btn);
      });
    }

    function renderPracticeBanner() {
      const variant = currentVariant();
      const total = variant.seats.length;

      if (practiceToggleBtn) {
        practiceToggleBtn.classList.toggle("is-active", state.practiceMode);
        practiceToggleBtn.setAttribute("aria-pressed", state.practiceMode ? "true" : "false");
        practiceToggleBtn.textContent = state.practiceMode ? "解説モードへ戻す" : "席次当て練習モード";
      }

      if (!practiceBannerEl) return;
      if (!state.practiceMode) {
        practiceBannerEl.hidden = true;
        return;
      }
      practiceBannerEl.hidden = false;

      if (state.revealedRanks.length >= total) {
        practiceBannerEl.className = "practice-banner is-complete";
        practiceBannerEl.innerHTML = `
          <div>
            <strong>全${total}席クリア！</strong>
            <span>${state.mistakes === 0 ? "ノーミスで完璧な席次判断です。" : `ミス ${state.mistakes}回 で全席正解しました。`}</span>
          </div>
          <button type="button" class="btn btn-sm btn-outline" id="seating-practice-retry">もう一度挑戦</button>
        `;
        const retryBtn = document.getElementById("seating-practice-retry");
        if (retryBtn) {
          retryBtn.addEventListener("click", () => {
            resetPractice();
            renderAll();
          });
        }
      } else {
        const targetLabel =
          state.nextTargetRank === 1
            ? "1番（最上座）"
            : state.nextTargetRank === total
              ? `${total}番（最下座）`
              : `${state.nextTargetRank}番目`;
        practiceBannerEl.className = "practice-banner";
        practiceBannerEl.innerHTML = `
          <div>
            <strong>練習中：次は「${targetLabel}」の席をクリック！</strong>
            <span>${state.feedbackText || "図の中の「？」から正しい席を選んでください。"}</span>
          </div>
          <span class="practice-progress">${state.revealedRanks.length} / ${total}</span>
        `;
      }
    }

    function renderDetail() {
      const variant = currentVariant();
      const total = variant.seats.length;
      const seat =
        variant.seats.find((s) => s.rank === state.selectedRank) || variant.seats[0];

      if (state.practiceMode && state.revealedRanks.length < total) {
        const lastRevealed =
          state.revealedRanks.length > 0
            ? variant.seats.find((s) => s.rank === state.revealedRanks[state.revealedRanks.length - 1])
            : null;
        if (lastRevealed) {
          detailEl.innerHTML = `
            <div class="seat-detail-head">
              <span class="rank-pill ${lastRevealed.rank === 1 ? "is-top" : lastRevealed.rank === total ? "is-bottom" : ""}">
                正解：${lastRevealed.rank}番（${lastRevealed.label}）
              </span>
              <h4>${lastRevealed.role}</h4>
            </div>
            <p class="seat-detail-reason">${lastRevealed.reason}</p>
            <div class="seat-detail-advice">
              <span class="advice-tag">実践ひとこと</span>
              <p>${lastRevealed.advice}</p>
            </div>
          `;
        } else {
          detailEl.innerHTML = `
            <div class="seat-detail-empty">
              <p class="seat-detail-empty-title">上座から順に席を当ててみましょう</p>
              <p>まずは <strong>1番（最上座）</strong> だと思う「？」マークをクリックしてください。迷ったら「入口から遠い・安全・見晴らしが良い」の3原則を思い出しましょう。</p>
            </div>
          `;
        }
        return;
      }

      const rankClass = seat.rank === 1 ? "is-top" : seat.rank === total ? "is-bottom" : "";
      const listHtml = variant.seats
        .slice()
        .sort((a, b) => a.rank - b.rank)
        .map((s) => {
          const active = s.rank === seat.rank ? " is-active" : "";
          const badgeCls = s.rank === 1 ? " is-top" : s.rank === total ? " is-bottom" : "";
          return `
            <button type="button" class="seat-list-item${active}" data-rank="${s.rank}">
              <span class="seat-list-num${badgeCls}">${s.rank}</span>
              <span class="seat-list-text">
                <strong>${s.label}</strong>
                <span>${s.role}</span>
              </span>
            </button>
          `;
        })
        .join("");

      detailEl.innerHTML = `
        <div class="seat-detail-head">
          <span class="rank-pill ${rankClass}">第${seat.rank}位 · ${seat.label}</span>
          <h4>${seat.role}</h4>
        </div>
        <p class="seat-detail-reason">${seat.reason}</p>
        <div class="seat-detail-advice">
          <span class="advice-tag">現場でのひとこと</span>
          <p>${seat.advice}</p>
        </div>
        <div class="seat-rank-list" aria-label="席次一覧">${listHtml}</div>
      `;

      detailEl.querySelectorAll(".seat-list-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedRank = Number(btn.getAttribute("data-rank"));
          renderSvg();
          renderDetail();
        });
      });
    }

    function renderSvg() {
      const variant = currentVariant();
      const total = variant.seats.length;
      svgEl.innerHTML = "";
      svgEl.appendChild(buildSceneBackdrop(variant.layoutType));

      const nodesGroup = el("g", { class: "seat-nodes-layer" });
      variant.seats.forEach((seat) => {
        const node = buildSeatNode(seat, total, state, (clicked) => {
          if (!state.practiceMode) {
            state.selectedRank = clicked.rank;
            renderSvg();
            renderDetail();
            return;
          }

          if (state.revealedRanks.includes(clicked.rank)) return;

          if (clicked.rank === state.nextTargetRank) {
            state.revealedRanks.push(clicked.rank);
            state.nextTargetRank += 1;
            state.wrongRank = null;
            state.selectedRank = clicked.rank;
            state.feedbackText = `正解！${clicked.rank}番（${clicked.label}）です。`;
            renderAll();
          } else {
            state.mistakes += 1;
            state.wrongRank = clicked.rank;
            state.feedbackText = `惜しい！その席は${state.nextTargetRank}番ではありません。入口や運転席との位置関係をもう一度確認してみましょう。`;
            renderSvg();
            renderPracticeBanner();
            window.setTimeout(() => {
              state.wrongRank = null;
              renderSvg();
            }, 650);
          }
        });
        nodesGroup.appendChild(node);
      });

      svgEl.appendChild(nodesGroup);
    }

    function renderAll() {
      const sc = currentScene();
      if (titleEl) titleEl.textContent = sc.name;
      if (badgeEl) badgeEl.textContent = sc.badge;
      if (summaryEl) summaryEl.textContent = sc.ruleSummary;
      if (tipEl) tipEl.textContent = sc.keyTip;

      renderTabs();
      renderVariants();
      renderPracticeBanner();
      renderSvg();
      renderDetail();
    }

    if (practiceToggleBtn) {
      practiceToggleBtn.addEventListener("click", () => {
        state.practiceMode = !state.practiceMode;
        resetPractice();
        renderAll();
      });
    }

    // Hero quick jump helper exposed globally
    window.selectSeatingScene = function (sceneId) {
      const idx = data.findIndex((s) => s.id === sceneId);
      if (idx >= 0) {
        state.sceneIndex = idx;
        state.variantIndex = 0;
        state.selectedRank = 1;
        state.practiceMode = false;
        resetPractice();
        renderAll();
      }
      const section = document.getElementById("seating");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    renderAll();
  }

  window.initBMSeatingSimulator = initSeatingSimulator;
})();
