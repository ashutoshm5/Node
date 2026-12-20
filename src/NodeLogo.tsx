const assetPathPrefix = "/assets";
const logoShadow = `${assetPathPrefix}/51a43e42d5422114.svg?theme=aqua-v2`;
const logoN = `${assetPathPrefix}/685fe885bed4f714.svg?theme=aqua-v2`;
const logoOBase = `${assetPathPrefix}/b954a232a52f4daa.svg?theme=aqua-v2`;
const logoO = `${assetPathPrefix}/8417c99fc0c3bbe8.svg?theme=aqua-v2`;
const logoD = `${assetPathPrefix}/4a4442d11525aba0.svg?theme=aqua-v2`;
const logoE = `${assetPathPrefix}/8970a100347ca10a.svg?theme=aqua-v2`;

export default function NodeLogo() {
  return (
    <a className="node-logo relative block" href="#home" aria-label="NODE home">
      {[0, 1].map((layer) => (
        <div className="logo-n-layer absolute" key={layer} aria-hidden="true">
          <img className="logo-shadow absolute" src={logoShadow} alt="" />
          <span className="logo-shade absolute" />
          <img className="logo-n absolute" src={logoN} alt="" />
        </div>
      ))}
      <img className="logo-o-base absolute" src={logoOBase} alt="" />
      <img className="logo-o absolute" src={logoO} alt="" />
      <img className="logo-d absolute" src={logoD} alt="" />
      <img className="logo-d absolute" src={logoD} alt="" />
      <img className="logo-e absolute" src={logoE} alt="" />
      <img className="logo-e absolute" src={logoE} alt="" />
    </a>
  );
}
