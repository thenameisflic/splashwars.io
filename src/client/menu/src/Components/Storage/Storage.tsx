import { h, Component } from "preact";
import { Item } from "../../../../../../config/items";
import swal from "sweetalert2";

interface StorageProps {
  inventory: Item[];
  inventorySpace: number;
  onRequestDiscard: ({ item: Item, index: number }) => any;
}

const renderItem = ({
  item,
  index,
  onRequestDiscard
}: {
  item?: Item;
  index: number;
  onRequestDiscard: ({ item: Item, index: number }) => any;
}) => (
  <div
    class="storage-container border mr-2 mb-2 d-flex align-items-center justify-content-center position-relative"
  
  >
    {item && (
      <a
        href="javascript:;"
        class="p-2 close-a"
        onClick={() => onRequestDiscard({ item, index })}
      >
        &times;
      </a>
    )}
    {item && <img src={item.image} style="width: 64px; height: 64px;" />}
  </div>
);

export default ({
  inventory,
  inventorySpace,
  onRequestDiscard
}: StorageProps) => (
  <div class="d-flex flex-wrap">
    {inventory.length === 0 && (
      <div>
        <h1 class="h1-sm">You don't have anything in your storage.</h1>
        <h3 class="mt-1 h3-sm">
          Collect items to your storage during the game. You have to survive for
          a few seconds for the items to be sent to your storage, so be careful
          not to get defeated or you'll lose them!
        </h3>
      </div>
    )}
    <div class="d-flex flex-wrap">
      {inventory.map((item, index) =>
        renderItem({ item, index, onRequestDiscard })
      )}
      {Array.from({ length: inventorySpace - inventory.length }).map(
        (item, index) =>
          renderItem({
            item: undefined,
            index: index + inventory.length,
            onRequestDiscard
          })
      )}
    </div>
  </div>
);
