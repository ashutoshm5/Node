const assetPathPrefix = "/assets";
const imgRectangle42088 = `${assetPathPrefix}/51a43e42d5422114.svg`;
const imgGroup2147207787 = `${assetPathPrefix}/685fe885bed4f714.svg`;
const imgFrame80 = `${assetPathPrefix}/8970a100347ca10a.svg`;
const imgFrame81 = `${assetPathPrefix}/4a4442d11525aba0.svg`;
const imgFrame77 = `${assetPathPrefix}/b954a232a52f4daa.svg`;
const imgFrame85 = `${assetPathPrefix}/8417c99fc0c3bbe8.svg`;

function LetterN({ shadow }: { shadow: "gradient" | "solid" }) {
  return (
    <div className="absolute h-[24.479px] left-0 top-[1.2px] w-[29.784px]">
      <div
        className="absolute flex inset-[-3.27%_9.86%_18.15%_74%] items-center justify-center"
        style={{ containerType: "size" }}
      >
        <div className="-rotate-90 flex-none h-[100cqw] w-[100cqh]">
          <div className="relative size-full">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRectangle42088} />
          </div>
        </div>
      </div>
      <div className="absolute flex h-[6.707px] items-center justify-center left-[21.26px] top-[12.42px] w-[6.639px]">
        <div className="-rotate-90 flex-none">
          {shadow === "gradient" ? (
            <div
              className="blur-[3.228px] h-[6.639px] relative w-[6.707px]"
              style={{
                backgroundImage:
                  "linear-gradient(-89.73258894376849deg, rgba(102, 102, 102, 0.57) 0.23102%, rgb(0, 0, 0) 62.442%)",
              }}
            />
          ) : (
            <div className="bg-black blur-[3.228px] h-[6.639px] relative w-[6.707px]" />
          )}
        </div>
      </div>
      <div className="absolute h-[24.445px] left-0 top-[0.03px] w-[29.784px]">
        <div className="absolute inset-[-3.42%_-1.14%_0_-0.84%]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2147207787} />
        </div>
      </div>
    </div>
  );
}

export default function NodeLogo() {
  return (
    <div role="img" aria-label="NODE" className="relative h-[25.681px] w-[109px] shrink-0">
      <LetterN shadow="gradient" />
      <LetterN shadow="solid" />
      {[0, 1].map((i) => (
        <div key={`e${i}`} className="absolute h-[24.846px] left-[86.16px] top-[0.4px] w-[22.842px]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFrame80} />
        </div>
      ))}
      {[0, 1].map((i) => (
        <div key={`d${i}`} className="absolute h-[25.02px] left-[57.31px] top-[0.4px] w-[24.168px]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFrame81} />
        </div>
      ))}
      <div className="absolute h-[25.647px] left-[31.26px] top-0 w-[24.702px]">
        <div className="absolute inset-[-16.97%_-26.12%_-20.95%_-23.65%]">
          <img alt="" className="block max-w-none size-full" src={imgFrame77} />
        </div>
      </div>
      <div className="absolute h-[25.647px] left-[31.26px] top-0 w-[24.702px]">
        <div className="absolute inset-[-15.39%_-24.48%_-19.37%_-22.01%]">
          <img alt="" className="block max-w-none size-full" src={imgFrame85} />
        </div>
      </div>
    </div>
  );
}
